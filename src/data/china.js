// What the three lists of src/sources/china.js do not say themselves, by hand.

const HK = 'Hong Kong', CN = 'China', US = 'United States', SG = 'Singapore';

// Alibaba Hong Kong Entrepreneurs Fund, by the number of the company's page. The page
// has no field for the country: it is here where the text or the web address says it,
// or where the company itself does. Left out where a company sits in several places.
const AEF = {
  1: { country: HK, status: 'public' }, 2: { country: HK, status: 'public' }, 3: { country: HK }, 4: { country: HK }, 5: { country: HK },
  6: { country: HK, status: 'inactive' }, 7: { country: HK, status: 'inactive' }, 8: { country: HK }, 9: { country: HK },
  11: { country: HK, status: 'public' }, 12: { country: US }, 13: { country: HK }, 14: { country: HK }, 15: { country: 'Thailand' }, 16: { country: HK },
  49: { country: HK }, 50: { country: HK }, 51: { country: US }, 52: { country: HK }, 53: { country: HK }, 55: { country: CN }, 58: { country: US, name: 'NEX' },
  65: { country: HK, name: 'viAct' }, 66: { country: HK }, 68: { country: HK }, 69: { country: HK, name: 'RaSpect', founders: ['Harris Sun Chi Chun'] }, 74: { country: HK, name: 'Farm66' },
  75: { country: HK, tags: ['AI', 'IoT', 'Real Estate'] }, // "FinTech" there, for sensors in lifts
   76: { country: HK }, 80: { country: HK, status: 'inactive' }, 81: { country: 'Israel' }, 85: { country: HK, name: 'OneDegree' }, 86: { country: HK },
  90: { country: HK }, 91: { country: HK }, 92: { country: HK }, 95: { country: HK }, 96: { country: HK }, 97: { country: HK },
  64: { name: 'ClinicOne' }, 100: { country: HK }, 102: { country: HK }, 103: { country: HK }, 108: { country: HK }, 109: { country: HK }, 110: { country: HK },
  114: { country: HK }, 115: { country: HK }, 116: { country: HK }, 117: { country: CN, city: 'Shenzhen' }, 118: { country: HK }, 119: { country: HK, name: 'Aitrasound Medical' },
  122: { country: HK, name: 'isBIM' }, 124: { country: HK }, 125: { country: CN }, 126: { country: CN, city: 'Shenzhen', name: 'Yueshi Robot', founders: ['Chen Bin', 'Chen Bowen', 'Zhang Haoran'] },
  127: { country: CN }, 128: { country: CN }, 129: { country: HK }, 133: { country: CN }, 134: { country: HK }, 136: { country: CN, city: 'Shanghai' }, 139: { country: CN },
  154: { name: 'Buzzy' }, 155: { country: CN }, 156: { country: CN, city: 'Beijing' },
};

// ZhenFund (Beijing), by the name on its page: the name the company goes by, and where
// it is. Many of its founders build abroad, so the fund's own country says nothing.
const ZHEN = {
  rednote: { country: CN }, 'Moonshot AI': { country: CN, city: 'Beijing' }, Manus: { country: SG }, Horizon: { name: 'Horizon Robotics', country: CN, status: 'public' },
  Momenta: { country: CN }, MetaX: { country: CN }, Lightelligence: { country: CN }, Enflame: { country: CN, website: 'https://www.enflame-tech.com' }, // the page links to somebody else's site
  Nuro: { country: US }, HeyGen: { country: US }, AutoX: {}, Genspark: { country: US }, YSG: { name: 'Yatsen', country: CN, status: 'public' }, UISEE: { country: CN },
  OPay: { country: 'Nigeria' }, 'Opus Clip': { name: 'OpusClip', country: US }, 'Apollo.io': { country: US }, WUJI: { country: CN }, Typeless: { country: US },
  'To Summer': { country: CN, city: 'Beijing' }, 'EHang Intelligence (EHang)': { name: 'EHang', country: CN, status: 'public' }, Waterdrop: { country: CN, status: 'public' },
  Flexiv: { country: CN }, 'Niu Electric': { name: 'NIU Technologies', country: CN, status: 'public' }, 'Simou Technology': { name: 'SmartMore', country: CN },
  'Tiger Brokers': { status: 'public' }, Habby: { country: SG }, 'Ling Zhi Chuangxin': { name: 'ADVANCE.AI', country: SG }, Synyi: { country: CN },
  'Ark Infinite': { name: 'ARX', country: CN }, Aibee: { country: CN }, Simpcare: { country: CN, city: 'Guangzhou' },
};

// MiraclePlus, once Y Combinator China: more than 630 startups, twelve of them named on
// its page, in Chinese. The English name is the company's own.
const MIRACLE_PAGE = 'https://www.miracleplus.com/en/companies';
const MIRACLE = [
  ['Standard Robots', '斯坦德机器人', 'https://www.standard-robots.com', 'Autonomous mobile robots that move goods inside factories.', ['Robotics', 'Manufacturing']],
  ['PaXini', '帕西尼', 'https://paxini.com', 'Tactile sensors, dexterous hands and humanoid robots that feel what they touch.', ['Robotics', 'Hardware']],
  ['Infrawaves', '基流科技', '', 'High-performance computing networks and clusters for training large AI models.', ['AI', 'Infrastructure']],
  ['Direct Drive Tech', '本末科技', '', 'Direct-drive motors and the robots built on them, on wheels and legs.', ['Robotics', 'Hardware']],
  ['Lightwheel AI', '光轮智能', 'https://www.lightwheel.ai', 'Simulation and synthetic data for training robots and embodied AI.', ['AI', 'Robotics']],
  ['Hypershell', '极壳科技', 'https://hypershell.tech', 'Powered exoskeletons for hiking, running and cycling.', ['Robotics', 'Consumer', 'Hardware']],
  ['GravityXR', '万有引力', 'https://www.gravityxr.com', 'Chips for AR, VR and mixed-reality headsets.', ['Semiconductors', 'AR/VR']],
  ['Xingyun Integrated Circuit', '行云', '', 'GPUs for running large AI models.', ['AI', 'Semiconductors']],
  ['Reexen Technology', '九天睿芯', 'https://www.reexen.com', 'Low-power chips that sense and compute in one place.', ['Semiconductors', 'IoT']],
  ['Fellou', 'Fellou', 'https://fellou.ai', 'A web browser with AI agents that do tasks for you.', ['AI']],
  ['Macaron', '马卡龙', 'https://macaron.im', 'A personal AI agent that builds small apps for everyday life.', ['AI', 'Consumer']],
  ['SiliconFlow', '硅基流动', 'https://www.siliconflow.com', 'A cloud to run open AI models through one API.', ['AI', 'Infrastructure']],
].map(([name, chinese, website, description, tags]) => ({ name, chinese, website, description, tags, sourceUrl: MIRACLE_PAGE }));

module.exports = { AEF, ZHEN, MIRACLE };
