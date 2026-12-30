// Package mods identifies GTNH add-ons, scripts and resource packs.
package mods

type Project struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Repo string `json:"repo"`
}

type File struct {
	Project
	Path        string `json:"path"`
	Version     string `json:"local"`
	Variant     string `json:"variant,omitempty"`
	ArchiveSize int64  `json:"-"`
	ScriptDate  string `json:"scriptDate,omitempty"`
}

var projects = []Project{
	{"ae2thing", "AE2 Thing · Fork", "GTNotLeisure/AE2Things"},
	{"bqapi", "BetterQuesting API", "GTNotLeisure/BetterQuestingAPI"},
	{"cropsnhext", "CropsNH Extension", "ramify-ame/cropsNH-extension"},
	{"ezminer", "EZMiner", "czqwq/EZMiner"},
	{"fmusic", "FMusic", "czqwq/FMusic"},
	{"functionalstorage", "Functional Storage", "GTNotLeisure/FunctionalStorageClassic"},
	{"gtit", "GTIT · GT Interesting Thing", "MIAOKATZE/GT-Interesting-Thing"},
	{"gtmb", "GTMB · 猫猫蓝图", "MIAOKATZE/GT-Miao-Blueprint"},
	{"gtneverreset", "GT-Never-Reset", "ikkkkkkkuuu/GT-Never-Reset"},
	{"gtnh-omni", "GTNH-Omni", "ramify-ame/GTNH-Omni"},
	{"gtnllib", "GTNLLib", "GTNotLeisure/GTNLLib"},
	{"gtnrlib", "GTNRLib", "ikkkkkkkuuu/GT-Never-Reset"},
	{"gtsr", "GTSR · 蒸汽重生", "MIAOKATZE/GT-Steam-Reborn"},
	{"gtswn", "GTSWN · 简易无线电网", "MIAOKATZE/GT-Simple-Wireless-Network"},
	{"immersivepaintingsnh", "Immersive Paintings NH", "czqwq/ImmersivePaintingsNH"},
	{"journeymap", "JourneyMap", "czqwq/Journeymap-Legacy"},
	{"libertas", "Libertas", "nimeng1299/libertas"},
	{"messtech", "MessTech", "czqwq/MessTech"},
	{"miaokatzecore", "MIAOKATZE Core", "MIAOKATZE/MIAOKATZE-Core"},
	{"myctmlib", "MyCTMLib", "GTNotLeisure/MyCTMLib"},
	{"neiguess", "NEI Guess", "GTNotLeisure/NEI-Guess"},
	{"omniocularunofficial", "OOU · OmniOcular Unofficial", "CCYF78/OmniOcular-Unofficial"},
	{"othtechnology", "123Technology", "CallmeSHaobe/123Technology"},
	{"sciencenotleisure", "GTNL · GT Not Leisure", "GTNotLeisure/GT-Not-Leisure"},
	{"simplification", "GTS · 格雷生产线简化", "QionSi/GregTech-Production-line-simplification"},
	{"tcautoresearchgtnh", "TC Auto Research GTNH", "quanquan1014/TCAutoResearchGTNH"},
	{"tenkeitech", "TenkeiTech", "gitudH5R8/TenkeiTech"},
	{"textures_patcher", "Textures Patcher", "ModernityGTNH/Textures-Patcher"},
	{"thinktech", "ThinkTech", "Ol925/ThinkTech"},
	{"torcherino", "Torcherino", "czqwq/Torcherino-GTNH"},
	{"twistspacetechnology", "Twist Space Technology", "Nxer/Twist-Space-Technology-Mod"},
	{"worldedit", "WorldEdit · GTNH", "GTNewHorizons/worldedit-gtnh"},
	{"ysmu", "YSM Unofficial", "czqwq/YesSteveModel-Unofficial"},
}

var scripts = Project{"oou-xml", "OOU · XML 脚本包", "CCYF78/GTNH_OmniOcular"}

var modernity = Project{"modernity-gtnh", "Modernity-GTNH", "ModernityGTNH/Modernity-GTNH"}
var modernityUI = Project{"modernity-gtnh-ui", "Modernity-GTNH-UI", "ModernityGTNH/Modernity-GTNH-UI"}
