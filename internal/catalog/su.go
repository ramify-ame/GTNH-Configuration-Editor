package catalog

import "slices"

const serverUtilities = "ServerUtilities"

var utilities = File{
	Paths:    []string{"serverutilities/serverutilities.cfg"},
	Options:  utilityOptions(),
	Optional: []Option{utilityDropoff()},
}

func utilityDropoff() Option {
	opt := sorter.Options[0]
	opt.ID = "su.general.dropoff.dropoffRadius"
	opt.Mod = serverUtilities
	opt.Section = "su-dropoff"
	return opt
}

func utilityOptions() []Option {
	options := slices.Concat(backupOptions, worldOptions, chunkOptions, commandOptions)
	for i := range options {
		opt := &options[i]
		opt.ID = "su." + opt.Group + "." + opt.Key
		opt.Mod = serverUtilities
		opt.Restart = true
	}
	return options
}
