export const report = {
  project: {
    title: 'PowerTitan 3.0 225 MWh BOD Calculation',
    subtitle: 'BESS 225 MWh BOL · SOC & Energy Analytics for Off-grid Green Ammonia Project',
    location: 'Ras Shukeir, Egypt',
    prepared: '23-May-2026',
    energyMWh: 225,
    cRate: 0.25,
    pcsMW: 56.25,
    duration: 4,
    poi: '33 kV MV switchgear / RES plant MV system',
    frequency: '50 Hz',
    windMW: 650,
    solarMW: 400,
    ambient: 50,
    records: 8760
  },
  bod: [
    ['BOL energy limit','225 MWh','Project battery limit used for all checks'],
    ['Design C-rate','0.25C','Four-hour design basis'],
    ['PCS power rating','56.25 MW','Calculated as 225 MWh × 0.25C'],
    ['Maximum modeled SOC','223 MWh','Below the 225 MWh BOL limit'],
    ['Minimum observed SOC','19 MWh','Deepest excursion in the annual profile'],
    ['Maximum hourly charging power','56.0 MW / 0.249C','Within the 0.25C PCS envelope'],
    ['Maximum hourly discharging power','41.0 MW / 0.182C','Within the 0.25C PCS envelope'],
    ['Equivalent full cycles','41.75 cycles/year','Equivalent to 0.114 cycles/day'],
    ['Average discharge per day','25.7 MWh/day','Average daily BESS energy delivery'],
    ['POI Voltage Level','33 kV','POI to RES plant MV switchgear'],
    ['System Frequency','50 Hz','Project frequency basis']
  ],
  environment: [
    ['Maximum ambient temperature','50°C'],
    ['Maximum mean daily temperature','47°C'],
    ['Minimum mean daily temperature','-5°C'],
    ['Yearly mean temperature','30°C'],
    ['Relative humidity','Max 100%; min 20%; average 75%; daily mean 95%'],
    ['Solar radiation','≥ 1100 W/m²'],
    ['Absolute black bulb temperature','75.7°C maximum recorded'],
    ['Sand storms','Occasional, especially in desert conditions'],
    ['Pollution','Heavy pollution ≥ 50 µS']
  ],
  formulas: [
    ['PCS rating','225 MWh × 0.25C','56.25 MW'],
    ['Duration','225 MWh / 56.25 MW','4.0 h'],
    ['ΔSOC','SOC(t) - SOC(t-1)','MWh/h'],
    ['Charge power','max(ΔSOC, 0)','MW'],
    ['Discharge power','max(-ΔSOC, 0)','MW'],
    ['C-rate','Power / 225 MWh','C'],
    ['Annual discharge throughput','Σ hourly discharge deltas','9,394 MWh/year'],
    ['EFC/year','9,394 MWh / 225 MWh','41.75 cycles/year'],
    ['EFC/day','41.75 / 365','0.114 cycles/day'],
    ['Average discharge/day','9,394 MWh / 365','25.7 MWh/day'],
    ['Min SOC / BOL','19 MWh / 225 MWh','8.4%'],
    ['Hours at full plateau','8,128 / 8,760','92.8%']
  ],
  socSummary: [
    ['Hourly records','8,760','One full year'],
    ['Unique SOC values','143','Discrete SOC sample values'],
    ['Maximum SOC','223 MWh','Observed plateau'],
    ['Minimum SOC','19 MWh','Deepest excursion'],
    ['Charge = discharge annual balance','9,394 = 9,394 MWh','Zero net annual energy balance'],
    ['Stable hours','8,035 h','91.7% of year'],
    ['Charging hours','347 h','4.0% of year'],
    ['Discharging hours','378 h','4.3% of year'],
    ['Observed full plateau','8,128 h','92.8% of year'],
    ['Hours below 50% BOL','58 h','Rare deep excursions']
  ],
  cRate: [
    { item: 'Design limit', value: 0.250 },
    { item: 'Max charge', value: 0.249 },
    { item: 'Max discharge', value: 0.182 },
    { item: 'Avg charge', value: 0.120 },
    { item: 'Avg discharge', value: 0.110 },
    { item: 'Annual eq.', value: 0.0048 }
  ],
  throughput: [
    { month: 'Jan', charge: 1220, discharge: 1250, efc: 5.4 },
    { month: 'Feb', charge: 1600, discharge: 1585, efc: 7.1 },
    { month: 'Mar', charge: 1540, discharge: 1505, efc: 6.7 },
    { month: 'Apr', charge: 610, discharge: 600, efc: 2.7 },
    { month: 'May', charge: 660, discharge: 640, efc: 2.9 },
    { month: 'Jun', charge: 390, discharge: 380, efc: 1.7 },
    { month: 'Jul', charge: 42, discharge: 40, efc: 0.2 },
    { month: 'Aug', charge: 55, discharge: 52, efc: 0.2 },
    { month: 'Sep', charge: 350, discharge: 320, efc: 1.4 },
    { month: 'Oct', charge: 360, discharge: 350, efc: 1.6 },
    { month: 'Nov', charge: 1300, discharge: 1350, efc: 6.0 },
    { month: 'Dec', charge: 1367, discharge: 1362, efc: 6.1 }
  ],
  operatingState: [
    { name: 'Stable', value: 8035, color: '#64748b' },
    { name: 'Charging', value: 347, color: '#22d3ee' },
    { name: 'Discharging', value: 378, color: '#f97316' }
  ],
  socDuration: [
    { x: 0, soc: 223 }, { x: 10, soc: 223 }, { x: 20, soc: 223 }, { x: 30, soc: 223 }, { x: 40, soc: 223 },
    { x: 50, soc: 223 }, { x: 60, soc: 223 }, { x: 70, soc: 223 }, { x: 80, soc: 223 }, { x: 90, soc: 223 },
    { x: 95, soc: 220 }, { x: 97, soc: 180 }, { x: 98.5, soc: 110 }, { x: 99.3, soc: 60 }, { x: 100, soc: 19 }
  ],
  critical: [
    ['#01','Day 263','20-Sep',201,22,'9.8%',124,0.55],
    ['#02','Day 71','12-Mar',187,36,'16.0%',121,0.54],
    ['#03','Day 359','25-Dec',177,46,'20.4%',183,0.81],
    ['#04','Day 332','28-Nov',172,51,'22.7%',135,0.60],
    ['#05','Day 311','07-Nov',170,53,'23.6%',109,0.48],
    ['#06','Day 35','04-Feb',167,36,'16.0%',171,0.76],
    ['#07','Day 337','03-Dec',156,67,'29.8%',206,0.92],
    ['#08','Day 67','08-Mar',153,70,'31.1%',167,0.74],
    ['#09','Day 291','18-Oct',153,19,'8.4%',138,0.61],
    ['#10','Day 124','04-May',146,77,'34.2%',187,0.83]
  ],
  soh: [
    [0,100.00,225.00,0.00,82.37,84.90,191.02,33.97,0.00],
    [1,97.56,219.51,5.49,82.14,83.33,182.93,36.58,8.10],
    [2,95.80,215.55,9.45,81.98,81.77,176.25,39.30,14.77],
    [3,94.40,212.40,12.60,81.83,80.20,170.35,42.05,20.68],
    [4,91.02,204.80,20.21,81.66,78.64,161.04,43.75,29.98],
    [5,91.72,206.37,18.63,81.52,77.07,159.05,47.32,31.98],
    [6,90.48,203.58,21.42,81.43,76.98,156.73,46.85,34.30],
    [7,89.21,200.72,24.28,81.31,76.87,154.30,46.42,36.73],
    [8,88.12,198.27,26.73,81.18,76.75,152.17,46.10,38.86],
    [9,87.00,195.75,29.25,81.07,76.64,150.03,45.72,40.99],
    [10,85.91,193.30,31.70,80.98,76.56,147.99,45.31,43.04],
    [11,84.84,190.89,34.11,80.84,76.43,145.89,45.00,45.13],
    [12,83.79,188.53,36.47,80.72,76.31,143.87,44.66,47.15],
    [13,82.76,186.21,38.79,80.61,76.21,141.91,44.30,49.11],
    [14,81.76,183.96,41.04,80.50,76.11,140.00,43.96,51.02],
    [15,80.77,181.73,43.27,80.39,76.00,138.12,43.61,52.91],
    [16,79.72,179.37,45.63,80.27,75.89,136.12,43.25,54.90],
    [17,78.81,177.32,47.68,80.14,75.77,134.35,42.97,56.68],
    [18,77.88,175.23,49.77,80.01,75.64,132.55,42.68,58.48],
    [19,76.96,173.16,51.84,79.88,75.52,130.77,42.39,60.26],
    [20,76.04,171.09,53.91,79.76,75.41,129.01,42.08,62.01]
  ],
  loss: [
    ['Storage loss from FAT to SAT','95.43%','Traceability / commissioning storage effect'],
    ['DC cable efficiency','99.99%','Included in ESS boundary'],
    ['DC/AC PCS bus efficiency','98.50%','Conversion stage'],
    ['LV AC cable efficiency','99.85%','LV collection'],
    ['MV transformer efficiency','99.20%','Step-up to MV'],
    ['MV AC cable efficiency','98.50%','Included in uploaded RTEMV profile'],
    ['HV transformer and HV cable','Excluded','Project sizing POI is 33 kV MV side']
  ],
  st5015: [
    ['A','SOL 225 MWh / 56.25 MW baseline',45,225.675,56.25,'100%',191.60,141.07,'Meets SOL DC and 4-hour power only; not EOL POI target.'],
    ['B','SOL 225 MWh / 60 MW alternative',48,240.720,60.00,'100%',204.37,150.48,'Matches earlier 60 MW dashboard; still not EOL POI target.'],
    ['C','EOL 225 MWh at MV POI, 100% DoD',72,361.08,90.00,'100%',306.56,225.72,'Energy-driven bulk oversizing; EMS can limit power.'],
    ['D','EOL 225 MWh at MV POI, 90% DoD sensitivity',80,401.20,100.00,'90%',306.56,225.72,'Adds explicit 10% SOC/DoD margin.']
  ],
  pt3: [
    ['Analytical 225 MWh BOL','—',225.00,1.00,56.25,191.02,171.04,140.61],
    ['33 blocks: SOL energy match',33,227.83,1.00,56.96,193.42,173.20,142.38],
    ['35 blocks: 60 MW match',35,241.64,1.00,60.41,205.15,183.69,151.01],
    ['53 blocks: EOL POI target',53,365.91,1.00,91.48,310.65,278.17,228.67],
    ['58 blocks: EOL POI + 90% DoD',58,400.43,0.90,100.11,305.96,273.97,225.22]
  ],
  comparison: [
    ['225 MWh BOL / 56.25 MW','45 blocks','33 blocks','12 fewer blocks'],
    ['60 MW SOL','48 blocks','35 blocks','13 fewer blocks'],
    ['225 MWh EOL at MV POI, 100% DoD','72 blocks','53 blocks','19 fewer blocks'],
    ['225 MWh EOL at MV POI, 90% DoD','80 blocks','58 blocks','22 fewer blocks']
  ],
  qa: [
    ['SOH Year 4/5 anomaly','Year 4 = 91.02%, Year 5 = 91.72% increases','Keep uploaded values and flag for OEM/workbook confirmation'],
    ['POI boundary','33 kV MV side','HV transformer and HV cable excluded from sizing RTEMV'],
    ['MV cable','Included in uploaded RTEMV profile','Recalculate RTE if contractual POI excludes MV cable'],
    ['EOL target','225 MWh delivered at 33 kV MV POI in Year 20','Requires oversizing, not only 225 MWh BOL'],
    ['EMS power limiting','Oversized cases install >56.25 MW','Power can be limited to BOD PCS target if required'],
    ['50 Hz / regional package','Project is 50 Hz and high ambient/pollution','Confirm local Sungrow configuration, corrosion class, IP/FSS, transformer ratings']
  ]
};
