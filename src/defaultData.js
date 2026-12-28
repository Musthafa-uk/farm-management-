export const defaultDiseases = [
  ...['Powdery Mildew','Downy Mildew','Rusts','Blights (Late Blight)','Anthracnose','Gray Mold (Botrytis)','Root Rot'].map(name=>({name,category:'Fungal'})),
  ...['Bacterial Wilt','Fire Blight','Cankers','Soft Rots'].map(name=>({name,category:'Bacterial'})),
  ...['Mosaic','Mottling','Rings','Stunted/Distorted Growth'].map(name=>({name,category:'Viral'})),
  ...['Nutrient Deficiency','Nutrient Burn','Salt/Chemical Exposure','Drought','Waterlogging','Sun/Heat Stress'].map(name=>({name,category:'Abiotic'})),
]
export const defaultPests = [
  ...['Aphids','Whiteflies','Thrips','Scale','Spider Mites'].map(name=>({name,category:'Sap-suckers'})),
  ...['Caterpillars','Beetles','Weevils','Leafminers','Stem/Wood Borers'].map(name=>({name,category:'Chewers & Borers'})),
  ...['Nematodes','Slugs/Snails','Mammals','Birds'].map(name=>({name,category:'Soil & Larger Feeders'})),
]