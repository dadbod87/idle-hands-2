/** IH2-052 original art keys. Geometry here describes drawings, not authority. */
import catalog from '../../public/art/homes/catalog.json' with {type:'json'};
export const HOME_ASSETS=catalog.assets.map(asset=>asset.id);
export const HOME_CATALOG=catalog;
export const HOME_ART={
 starterExterior:'home-starter-exterior',expandedExterior:'home-expanded-exterior',
 starterInterior:'home-starter-interior',expandedInterior:'home-expanded-interior',
 exteriorSize:{width:208,height:248},exteriorFoot:{x:104,y:240},
 interiorDoor:{x:304,y:448},bedBlockedTiles:[2,2,4,3] as const,
 furniture:{
  'committee-wind-chime':{world:'home-committee-wind-chime-world',icon:'home-committee-wind-chime-icon',width:90,height:126,foot:{x:45,y:119}},
  'kiln-patchwork-screen':{world:'home-kiln-patchwork-screen-world',icon:'home-kiln-patchwork-screen-icon',width:126,height:104,foot:{x:63,y:96}},
  'orchard-trellis':{world:'home-orchard-trellis-world',icon:'home-orchard-trellis-icon',width:152,height:142,foot:{x:76,y:134}},
  'river-reed-runner':{world:'home-river-reed-runner-world',icon:'home-river-reed-runner-icon',width:124,height:76,foot:{x:62,y:38}},
  'workshop-timekeeper':{world:'home-workshop-timekeeper-world',icon:'home-workshop-timekeeper-icon',width:72,height:120,foot:{x:36,y:110}},
  'apothecary-cabinet':{world:'home-apothecary-cabinet-world',icon:'home-apothecary-cabinet-icon',width:80,height:108,foot:{x:40,y:98}},
  'damp-boot-rack':{world:'home-damp-boot-rack-world',icon:'home-damp-boot-rack-icon',width:90,height:98,foot:{x:45,y:88}},
  'two-person-bench':{world:'home-two-person-bench-world',icon:'home-two-person-bench-icon',width:128,height:92,foot:{x:64,y:83}},
  teapot:{world:'home-teapot-world',icon:'home-teapot-icon',width:80,height:80,foot:{x:40,y:74}},
  letterbox:{world:'letterbox-leaf-closed',icon:'letterbox-leaf-closed',width:80,height:112,foot:{x:40,y:106}},
  planter:{world:'home-planter-world',icon:'home-planter-icon',width:64,height:80,foot:{x:32,y:75}},
  stool:{world:'home-stool-world',icon:'home-stool-icon',width:64,height:64,foot:{x:32,y:59}},
  rug:{world:'home-rug-world',icon:'home-rug-icon',width:96,height:64,foot:{x:48,y:32}},
  lamp:{world:'home-lamp-world',icon:'home-lamp-icon',width:64,height:96,foot:{x:32,y:91}},
  crate:{world:'home-crate-world',icon:'home-crate-icon',width:64,height:64,foot:{x:32,y:60}},
  easel:{world:'home-easel-world',icon:'home-easel-icon',width:80,height:112,foot:{x:40,y:106}},
  shelf:{world:'home-shelf-world',icon:'home-shelf-icon',width:80,height:96,foot:{x:40,y:91}}
 },
 materials:{scrap:'home-scrap-icon',timber:'home-timber-icon',supplies:'home-supplies-icon'}
} as const;
