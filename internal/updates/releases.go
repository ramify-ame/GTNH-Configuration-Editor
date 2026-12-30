package updates

import (
	"strings"

	"trico/gtnh/internal/github"
	"trico/gtnh/internal/mods"
)

func sourceFor(file mods.File) github.Source {
	source := github.Source{Repo: file.Repo, Feed: github.Latest}
	switch file.ID {
	case "gtnh-omni":
		source.Feed = github.GitTags
	case "modernity-gtnh", "modernity-gtnh-ui":
		source.Feed = github.Weekly
	case "sciencenotleisure":
		source.Feed = github.Assets
		if strings.HasPrefix(file.Variant, "dev-") {
			source.Feed = github.DevBuild
		}
	case "gtneverreset", "gtnrlib", "libertas", "simplification", "oou-xml", "textures_patcher":
		source.Feed = github.Assets
	default:
		if strings.HasPrefix(file.Repo, "czqwq/") || strings.HasPrefix(file.Repo, "GTNotLeisure/") {
			source.Feed = github.Assets
		}
	}
	return source
}

type candidate struct {
	tag     string
	version string
	variant string
	asset   string
	other   string
}

// findRelease selects the most recent release containing a matching distributable.
func findRelease(file mods.File, feed github.Feed, releases []github.Release) candidate {
	var unnumbered candidate
	for _, release := range releases {
		if release.Draft || release.Prerelease && feed != github.DevBuild {
			continue
		}
		switch feed {
		case github.Latest:
			return candidate{tag: release.Tag, version: strings.TrimPrefix(release.Tag, "v")}
		case github.GitTags:
			parts := versionPattern.FindStringSubmatch(release.Tag)
			if parts != nil && parts[2] == "" {
				return candidate{tag: release.Tag, version: parts[1]}
			}
		default:
			found := matchingJar(file, release)
			if found.version == "" {
				continue
			}
			if versionPattern.MatchString(found.version) {
				found.other = unnumbered.tag
				return found
			}
			if unnumbered.tag == "" {
				unnumbered = found
			}
		}
	}
	return unnumbered
}

func matchingJar(file mods.File, release github.Release) candidate {
	var compatible candidate
	for _, asset := range release.Assets {
		jar, ok := mods.Jar(asset.Name)
		if !ok || jar.ID != file.ID {
			continue
		}
		item := candidate{tag: release.Tag, version: jar.Version, variant: jar.Variant, asset: asset.Name}
		if file.Variant == jar.Variant {
			return item
		}
		if sameSeries(file, jar) {
			compatible = item
		}
	}
	return compatible
}

func sameSeries(local, remote mods.File) bool {
	switch local.ID {
	case "simplification":
		return strings.HasPrefix(local.Variant, "2.9.") && remote.Variant == "2.9.x"
	case "myctmlib":
		return strings.HasPrefix(local.Variant, "29") && strings.HasPrefix(remote.Variant, "29")
	case "libertas":
		return strings.HasPrefix(local.Variant, "2.9.") && strings.HasPrefix(remote.Variant, "2.9.")
	}
	return false
}
