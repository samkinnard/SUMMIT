/* IPF GL (classic) percentiles 1–99 by sex and age bracket.
   OpenPowerlifting bulk CSV 2026-12-12 (public domain). Raw, drug-tested (Tested=Yes), sanctioned full-power (SBD) results from 2015 on; best IPF GL (classic) per lifter per age bracket.
   Computed for SUMMIT on Dec 17, 2026. n per bracket: M 14-17: 35466; M 18-23: 78286; M 24-29: 49648; M 30-34: 23495; M 35-39: 12156; M 40-44: 8338; M 45-49: 5332; M 50-54: 4304; M 55-59: 2977; M 60-64: 2346; M 65-69: 1349; M 70-120: 1166; F 14-17: 12037; F 18-23: 29448; F 24-29: 25454; F 30-34: 14387; F 35-39: 9273; F 40-44: 6712; F 45-49: 4357; F 50-54: 3019; F 55-59: 1805; F 60-64: 1245; F 65-69: 658; F 70-120: 409 */
const GL_PCT={"br":[[14,17],[18,23],[24,29],[30,34],[35,39],[40,44],[45,49],[50,54],[55,59],[60,64],[65,69],[70,120]],"M":{"0":[33.0,36.3,38.5,40.4,41.8,43.2,44.2,45.2,46.2,46.9,47.6,48.3,49.0,49.7,50.3,50.9,51.5,52.0,52.5,53.0,53.5,54.0,54.4,54.9,55.4,55.8,56.2,56.7,57.1,57.5,57.9,58.3,58.7,59.1,59.4,59.8,60.1,60.5,60.8,61.2,61.5,61.9,62.2,62.5,62.8,63.1,63.4,63.7,64.0,64.4,64.7,65.0,65.4,65.7,66.0,66.3,66.6,66.9,67.2,67.5,67.8,68.1,68.5,68.8,69.1,69.4,69.7,70.1,70.4,70.7,71.0,71.4,71.7,72.1,72.4,72.8,73.2,73.6,74.0,74.4,74.8,75.3,75.7,76.2,76.7,77.2,77.8,78.3,78.9,79.5,80.2,81.0,81.7,82.6,83.6,84.8,86.3,88.3,91.1],"1":[45.7,49.8,52.1,54.0,55.4,56.6,57.6,58.5,59.3,60.0,60.7,61.4,61.9,62.5,63.0,63.5,63.9,64.4,64.8,65.2,65.6,66.0,66.4,66.8,67.1,67.5,67.8,68.1,68.5,68.8,69.1,69.5,69.8,70.1,70.4,70.7,71.0,71.3,71.5,71.8,72.1,72.4,72.7,73.0,73.3,73.6,73.8,74.1,74.4,74.7,75.0,75.3,75.5,75.8,76.1,76.4,76.6,76.9,77.2,77.5,77.8,78.1,78.4,78.7,79.0,79.3,79.6,79.9,80.2,80.6,80.9,81.2,81.6,81.9,82.3,82.6,83.0,83.4,83.8,84.2,84.6,85.0,85.5,85.9,86.4,86.9,87.4,87.9,88.5,89.1,89.8,90.5,91.4,92.4,93.5,94.7,96.2,98.2,101.6],"2":[47.2,51.6,54.1,55.8,57.1,58.3,59.4,60.3,61.2,62.0,62.7,63.4,64.0,64.5,65.1,65.6,66.1,66.5,66.9,67.3,67.8,68.1,68.5,68.9,69.3,69.6,70.0,70.3,70.6,71.0,71.3,71.6,71.9,72.2,72.5,72.8,73.1,73.4,73.7,74.1,74.4,74.7,75.0,75.3,75.6,75.9,76.1,76.4,76.7,77.0,77.3,77.5,77.8,78.1,78.4,78.7,79.0,79.3,79.6,79.9,80.2,80.5,80.9,81.1,81.5,81.8,82.1,82.4,82.8,83.1,83.5,83.8,84.2,84.5,84.9,85.3,85.6,86.0,86.4,86.9,87.3,87.7,88.2,88.7,89.2,89.7,90.3,90.9,91.5,92.2,92.9,93.7,94.6,95.5,96.6,97.8,99.4,101.4,104.7],"3":[45.4,49.6,52.3,54.1,55.5,56.8,57.9,58.9,59.7,60.5,61.2,61.9,62.5,63.0,63.5,64.1,64.6,65.1,65.5,66.0,66.5,66.9,67.2,67.7,68.1,68.4,68.8,69.1,69.4,69.8,70.1,70.4,70.8,71.1,71.5,71.8,72.1,72.4,72.7,73.0,73.3,73.6,73.9,74.2,74.5,74.8,75.1,75.4,75.7,76.0,76.3,76.6,76.9,77.2,77.5,77.9,78.2,78.5,78.8,79.2,79.5,79.9,80.2,80.5,80.8,81.1,81.5,81.8,82.1,82.5,82.8,83.2,83.5,83.9,84.3,84.6,85.0,85.4,85.8,86.2,86.7,87.1,87.6,88.0,88.5,89.0,89.7,90.3,90.9,91.7,92.4,93.2,94.0,95.0,96.1,97.4,99.0,100.8,104.0],"4":[42.9,47.3,49.9,51.7,53.2,54.6,55.7,56.6,57.5,58.2,58.8,59.4,60.0,60.7,61.2,61.7,62.1,62.6,63.1,63.5,64.1,64.5,64.9,65.3,65.7,66.1,66.5,66.8,67.2,67.4,67.8,68.2,68.5,68.9,69.2,69.6,69.9,70.2,70.6,70.9,71.2,71.5,71.8,72.1,72.4,72.7,73.0,73.3,73.6,74.0,74.3,74.6,74.9,75.2,75.5,75.8,76.1,76.4,76.7,76.9,77.2,77.5,77.8,78.1,78.5,78.8,79.1,79.5,79.8,80.1,80.5,80.8,81.2,81.5,81.9,82.4,82.8,83.3,83.7,84.1,84.5,85.1,85.5,86.0,86.6,87.2,87.7,88.3,88.9,89.7,90.4,91.2,92.1,93.1,94.2,95.5,97.1,99.3,102.5],"5":[40.3,45.9,48.3,50.3,51.7,52.8,53.7,54.7,55.5,56.2,56.9,57.5,58.1,58.7,59.2,59.7,60.2,60.8,61.3,61.7,62.1,62.5,62.9,63.3,63.6,64.0,64.4,64.8,65.1,65.4,65.7,66.1,66.5,66.9,67.2,67.5,67.9,68.2,68.4,68.7,69.0,69.4,69.7,70.1,70.4,70.7,70.9,71.2,71.5,71.9,72.2,72.4,72.8,73.1,73.4,73.7,73.9,74.2,74.5,74.8,75.1,75.4,75.6,76.0,76.3,76.6,76.9,77.2,77.6,78.0,78.3,78.6,78.9,79.3,79.6,80.0,80.4,80.8,81.2,81.5,81.9,82.3,82.7,83.1,83.6,84.2,84.7,85.1,85.7,86.3,87.2,87.9,88.6,89.4,90.6,92.1,93.9,95.4,98.9],"6":[38.0,42.4,45.5,47.4,48.6,49.4,50.7,51.6,52.5,53.1,53.8,54.4,55.2,56.0,56.7,57.3,58.0,58.4,58.9,59.3,59.8,60.2,60.6,61.0,61.3,61.7,62.0,62.3,62.7,63.0,63.3,63.7,64.0,64.2,64.6,64.9,65.3,65.6,65.9,66.2,66.6,66.9,67.1,67.4,67.8,68.1,68.5,68.9,69.2,69.5,69.8,70.0,70.3,70.6,70.9,71.1,71.4,71.8,72.1,72.3,72.6,72.9,73.1,73.5,73.8,74.0,74.3,74.7,74.9,75.2,75.6,75.8,76.2,76.5,76.8,77.2,77.5,77.8,78.2,78.6,79.0,79.4,79.8,80.1,80.5,81.0,81.4,82.1,82.7,83.3,84.0,84.6,85.5,86.4,87.5,88.6,90.1,92.0,94.9],"7":[37.8,41.4,43.4,45.1,46.2,47.4,48.4,49.2,50.0,50.8,51.7,52.6,53.4,54.1,54.7,55.3,55.7,56.2,56.7,57.1,57.5,58.0,58.4,58.8,59.1,59.4,59.7,60.1,60.5,60.9,61.2,61.5,62.0,62.3,62.5,62.7,63.0,63.3,63.6,63.9,64.2,64.4,64.7,65.0,65.2,65.5,65.7,66.0,66.3,66.5,66.9,67.1,67.3,67.6,67.9,68.2,68.5,68.9,69.2,69.5,69.8,70.1,70.3,70.6,70.9,71.1,71.4,71.7,72.0,72.3,72.6,73.0,73.3,73.6,74.0,74.2,74.6,74.9,75.3,75.7,76.1,76.5,77.0,77.3,77.7,78.2,78.7,79.3,79.9,80.4,80.9,81.4,82.1,83.0,83.8,84.8,85.9,88.0,90.2],"8":[34.9,39.0,41.0,42.4,43.8,44.8,45.9,46.7,47.5,48.3,48.8,49.5,50.2,50.7,51.3,51.8,52.4,52.9,53.5,54.0,54.3,54.8,55.2,55.5,56.0,56.3,56.7,57.0,57.4,57.8,58.2,58.4,58.8,59.1,59.4,59.7,60.0,60.3,60.6,60.9,61.2,61.6,61.9,62.3,62.6,63.0,63.2,63.5,63.7,64.0,64.2,64.4,64.6,64.9,65.1,65.4,65.8,66.0,66.3,66.6,66.8,67.0,67.3,67.6,67.9,68.2,68.4,68.7,69.0,69.3,69.6,69.9,70.4,70.7,71.1,71.3,71.8,72.2,72.5,72.8,73.2,73.4,73.8,74.3,74.8,75.2,75.6,76.0,76.4,77.0,77.6,78.4,79.3,80.0,80.7,81.7,83.1,84.7,88.3],"9":[30.4,35.0,36.7,39.0,40.1,41.1,41.7,42.7,43.3,44.0,44.9,45.2,45.8,46.4,46.8,47.4,47.9,48.3,48.8,49.1,49.5,50.1,50.6,51.0,51.4,51.8,52.2,52.7,52.9,53.2,53.5,53.8,54.2,54.5,54.7,55.0,55.2,55.5,55.8,56.1,56.5,56.8,57.1,57.6,58.0,58.3,58.6,58.8,59.1,59.4,59.7,60.1,60.4,60.6,60.9,61.2,61.6,62.0,62.5,62.8,63.0,63.4,63.6,63.9,64.2,64.5,64.8,65.1,65.5,65.9,66.2,66.5,66.9,67.1,67.4,67.7,68.0,68.4,68.8,69.1,69.5,69.9,70.3,70.8,71.3,71.7,72.0,72.6,73.1,73.5,74.1,74.8,75.6,76.3,77.2,78.2,79.4,81.1,84.3],"10":[29.2,32.1,33.7,34.5,35.6,36.5,37.3,38.6,39.3,40.0,40.9,41.4,41.8,42.2,42.7,43.3,43.7,44.0,44.6,45.1,45.6,46.0,46.3,46.8,47.0,47.6,47.9,48.1,48.5,48.8,49.1,49.4,49.7,50.0,50.3,50.7,50.9,51.4,51.6,51.9,52.3,52.7,53.0,53.2,53.7,54.0,54.2,54.4,54.8,55.1,55.4,55.7,55.9,56.4,56.7,57.1,57.3,57.6,57.8,58.1,58.4,58.9,59.0,59.3,59.6,59.7,60.0,60.3,60.4,60.7,60.9,61.3,61.6,61.9,62.1,62.6,63.1,63.3,64.0,64.4,64.8,65.0,65.4,65.9,66.3,66.6,67.2,67.7,68.6,69.3,69.7,70.0,70.8,71.2,72.3,73.1,74.7,76.1,79.3],"11":[24.6,26.8,27.5,29.6,31.0,32.1,33.0,33.4,34.3,34.9,35.2,35.7,35.8,36.5,37.0,37.4,37.6,37.9,38.4,38.8,39.3,39.7,40.0,40.5,40.8,41.3,41.6,42.0,42.3,42.6,42.8,43.3,43.6,43.8,44.1,44.3,44.6,45.0,45.4,45.6,45.9,46.2,46.5,46.7,47.0,47.2,47.5,47.9,48.3,48.7,49.1,49.5,49.7,49.9,50.1,50.5,50.8,51.1,51.4,51.7,52.1,52.3,52.5,52.8,52.9,53.2,53.6,53.9,54.3,54.7,54.9,55.3,55.7,56.2,56.5,56.9,57.2,57.6,57.9,58.3,58.6,58.8,59.2,59.8,60.3,60.8,61.1,61.4,62.1,62.6,63.1,63.9,64.7,65.3,66.1,67.2,68.2,70.0,71.6]},"F":{"0":[30.6,33.6,35.8,37.5,38.6,39.5,40.5,41.3,42.2,42.9,43.6,44.1,44.8,45.4,45.9,46.5,47.0,47.4,47.9,48.4,48.8,49.2,49.6,49.9,50.3,50.7,51.1,51.5,51.8,52.1,52.5,52.8,53.2,53.6,53.9,54.2,54.5,54.8,55.2,55.4,55.7,56.0,56.3,56.7,57.0,57.3,57.6,57.9,58.2,58.5,58.7,59.0,59.3,59.6,59.9,60.2,60.5,60.9,61.2,61.5,61.9,62.2,62.5,62.8,63.2,63.6,63.9,64.3,64.6,64.9,65.3,65.7,66.2,66.6,67.0,67.4,67.9,68.3,68.8,69.3,69.8,70.3,70.9,71.4,72.0,72.6,73.3,74.0,74.6,75.3,76.1,77.1,78.1,79.3,80.4,81.9,83.5,85.6,89.8],"1":[36.9,41.1,43.5,45.2,46.5,47.7,48.7,49.6,50.4,51.3,51.9,52.6,53.2,53.8,54.3,54.8,55.4,55.8,56.3,56.8,57.3,57.7,58.1,58.5,58.9,59.4,59.8,60.2,60.5,60.9,61.2,61.6,61.9,62.2,62.5,62.9,63.2,63.6,63.9,64.2,64.6,64.9,65.2,65.6,65.9,66.2,66.6,66.9,67.3,67.6,68.0,68.3,68.6,68.9,69.3,69.6,69.9,70.2,70.6,70.9,71.3,71.6,71.9,72.2,72.6,73.0,73.3,73.7,74.1,74.5,74.9,75.3,75.7,76.1,76.5,76.9,77.4,77.8,78.3,78.8,79.3,79.8,80.4,81.0,81.6,82.2,82.8,83.6,84.2,85.0,85.9,86.8,87.8,89.1,90.4,91.8,93.8,96.0,100.2],"2":[40.1,43.4,45.3,47.0,48.1,49.2,50.1,51.0,51.7,52.5,53.1,53.7,54.3,54.9,55.5,56.0,56.5,57.0,57.5,57.9,58.3,58.7,59.1,59.5,59.9,60.3,60.7,61.1,61.5,61.9,62.3,62.6,63.0,63.3,63.7,64.0,64.3,64.7,65.0,65.3,65.7,66.1,66.4,66.7,67.1,67.4,67.8,68.1,68.4,68.7,69.1,69.4,69.8,70.1,70.4,70.7,71.1,71.4,71.7,72.1,72.4,72.8,73.1,73.5,73.9,74.3,74.6,75.0,75.4,75.8,76.1,76.5,77.0,77.4,77.8,78.2,78.7,79.2,79.8,80.3,80.9,81.4,82.0,82.5,83.2,83.8,84.4,85.1,85.9,86.8,87.7,88.8,90.0,91.3,92.6,94.2,96.3,99.0,103.7],"3":[38.4,41.6,43.8,45.3,46.4,47.5,48.4,49.4,50.1,50.8,51.4,52.1,52.6,53.2,53.8,54.3,54.8,55.2,55.7,56.1,56.5,56.9,57.4,57.7,58.1,58.4,58.8,59.1,59.5,59.8,60.1,60.5,60.8,61.2,61.5,61.8,62.2,62.5,62.9,63.2,63.5,63.9,64.3,64.6,65.0,65.4,65.7,66.1,66.4,66.6,67.0,67.3,67.7,68.0,68.3,68.7,69.0,69.4,69.7,70.1,70.4,70.8,71.1,71.5,71.9,72.3,72.7,73.0,73.5,73.8,74.2,74.7,75.2,75.6,76.1,76.6,77.1,77.5,78.1,78.5,79.0,79.5,80.1,80.7,81.3,82.1,82.8,83.5,84.3,85.2,86.0,87.1,88.3,89.6,90.9,92.4,94.6,97.6,102.1],"4":[38.4,40.8,42.7,44.0,45.4,46.4,47.2,47.9,48.6,49.3,49.8,50.5,51.1,51.6,52.2,52.7,53.2,53.6,54.1,54.5,55.0,55.5,55.9,56.3,56.7,57.1,57.5,57.9,58.2,58.6,58.9,59.3,59.6,59.9,60.3,60.6,60.9,61.2,61.6,61.9,62.2,62.5,62.8,63.1,63.4,63.8,64.1,64.4,64.7,65.0,65.4,65.7,66.1,66.4,66.8,67.1,67.5,67.8,68.1,68.5,68.8,69.2,69.5,69.8,70.2,70.5,70.9,71.2,71.6,72.0,72.5,72.9,73.3,73.7,74.2,74.6,75.0,75.5,76.0,76.4,77.0,77.5,78.1,78.7,79.4,80.1,80.8,81.6,82.3,83.1,83.9,84.9,86.0,87.0,88.5,90.3,92.5,95.7,99.5],"5":[36.2,39.5,41.3,42.7,43.3,44.5,45.3,46.2,46.9,47.5,48.2,48.8,49.4,49.8,50.3,50.7,51.2,51.7,52.1,52.6,53.0,53.4,53.8,54.2,54.6,54.9,55.3,55.7,56.1,56.4,56.8,57.1,57.4,57.7,58.1,58.5,58.8,59.1,59.5,59.8,60.2,60.6,60.9,61.2,61.5,61.8,62.1,62.5,62.8,63.2,63.5,63.9,64.2,64.5,64.9,65.3,65.6,66.0,66.4,66.8,67.1,67.4,67.8,68.1,68.4,68.8,69.2,69.7,70.0,70.4,70.8,71.2,71.6,72.0,72.5,73.0,73.4,73.8,74.2,74.7,75.2,75.7,76.3,76.9,77.4,78.1,78.8,79.5,80.2,81.0,81.8,82.7,83.7,84.9,86.2,87.4,89.1,91.9,96.6],"6":[33.9,36.9,38.8,40.2,41.1,42.0,42.8,43.8,44.7,45.4,46.1,46.6,47.3,47.7,48.2,48.6,49.1,49.5,50.1,50.7,51.1,51.5,51.8,52.2,52.5,53.0,53.3,53.7,54.0,54.3,54.7,55.0,55.4,55.6,55.9,56.3,56.7,57.0,57.3,57.7,58.0,58.3,58.6,58.8,59.2,59.4,59.7,60.0,60.4,60.6,61.0,61.3,61.7,62.0,62.3,62.5,62.9,63.3,63.6,63.9,64.4,64.6,64.9,65.3,65.7,66.0,66.4,66.7,67.0,67.3,67.6,68.0,68.4,68.9,69.4,69.8,70.2,70.6,71.2,71.6,72.1,72.5,73.1,73.7,74.4,75.1,75.9,76.5,77.0,77.8,78.6,79.6,80.8,81.8,83.1,84.9,87.0,89.9,93.8],"7":[32.3,35.4,37.1,38.4,39.5,40.4,41.2,42.2,42.7,43.3,43.8,44.3,44.8,45.4,46.0,46.5,46.8,47.3,47.6,48.1,48.6,49.0,49.3,49.7,50.0,50.3,50.8,51.1,51.5,51.8,52.2,52.5,52.9,53.1,53.7,54.0,54.2,54.5,54.9,55.1,55.4,55.8,56.2,56.6,56.9,57.2,57.4,57.7,58.0,58.3,58.6,59.0,59.3,59.6,60.0,60.2,60.5,60.9,61.2,61.5,61.8,62.1,62.5,62.8,63.1,63.5,63.9,64.3,64.7,65.1,65.5,65.9,66.2,66.7,67.2,67.6,68.1,68.5,68.9,69.4,69.9,70.3,70.8,71.3,71.7,72.4,72.9,73.4,74.0,74.7,75.7,76.3,77.3,78.4,79.6,80.7,82.2,84.9,89.4],"8":[30.5,33.9,35.5,36.7,37.7,38.3,39.3,39.9,40.6,41.2,41.7,42.3,42.6,42.9,43.5,44.1,44.5,44.9,45.4,45.8,46.3,46.6,46.9,47.2,47.5,47.9,48.1,48.6,48.9,49.3,49.6,49.9,50.1,50.5,50.8,51.1,51.4,51.7,52.0,52.3,52.6,52.8,53.2,53.3,53.7,54.2,54.6,55.0,55.4,55.7,55.9,56.1,56.3,56.5,56.9,57.2,57.5,57.9,58.3,58.6,59.0,59.3,59.6,59.9,60.3,60.6,60.9,61.3,61.7,62.1,62.4,62.8,63.1,63.6,63.9,64.3,64.6,65.1,65.4,65.9,66.3,66.7,67.4,68.1,68.5,68.9,69.6,70.3,70.8,71.3,71.9,73.0,74.1,75.1,76.5,78.0,80.4,82.7,85.8],"9":[24.8,28.6,30.8,32.4,33.2,34.7,35.7,36.6,37.4,37.8,38.3,38.8,39.4,39.9,40.6,41.0,41.3,41.7,42.1,42.6,43.1,43.7,44.0,44.2,44.5,44.8,45.3,45.6,45.8,46.0,46.5,46.8,47.1,47.4,47.6,48.0,48.1,48.6,48.9,49.2,49.4,49.6,49.9,50.1,50.5,50.9,51.3,51.5,51.9,52.3,52.5,52.9,53.2,53.5,54.0,54.4,54.6,54.9,55.1,55.4,55.7,55.9,56.1,56.4,56.7,57.2,57.5,57.8,58.4,58.8,59.2,59.4,59.9,60.4,60.6,60.9,61.3,61.7,62.2,62.7,63.2,63.6,64.1,64.4,64.8,65.3,65.6,66.2,66.9,67.6,68.2,68.8,69.6,70.6,71.9,73.6,75.7,77.3,81.0],"10":[25.6,28.8,30.7,31.4,32.2,32.6,33.6,34.6,35.3,35.9,36.3,37.3,37.9,38.4,38.8,39.0,39.1,39.5,39.7,40.2,40.6,40.9,41.3,41.6,41.9,42.4,42.7,43.0,43.3,43.5,43.9,44.2,44.5,44.9,45.3,45.5,45.8,46.1,46.4,46.6,47.0,47.3,48.0,48.2,48.5,48.6,48.8,49.1,49.2,49.5,49.7,50.0,50.1,50.3,50.5,50.7,50.9,51.1,51.4,51.9,52.2,52.6,52.9,53.1,53.5,53.7,54.1,54.5,55.1,55.5,55.6,56.0,56.2,56.6,56.9,57.4,58.5,58.7,59.0,59.9,60.1,60.3,60.5,61.1,61.6,62.4,62.7,63.5,64.0,64.6,65.3,66.0,67.8,68.2,69.6,70.6,71.9,73.2,74.2],"11":[23.1,24.7,26.1,27.7,28.2,29.2,30.3,31.4,31.6,32.0,32.7,33.1,33.2,33.8,34.1,34.4,34.9,35.2,35.4,35.6,35.8,36.0,36.2,36.4,36.6,36.9,37.0,37.6,37.6,37.9,38.3,38.4,38.6,39.0,39.2,39.6,39.9,40.3,40.5,41.0,41.5,41.7,41.9,42.4,42.8,43.2,43.4,43.6,43.7,43.9,44.4,44.7,45.2,45.4,45.5,45.9,46.4,46.5,46.8,47.4,47.5,47.8,47.9,48.3,48.6,48.7,49.0,49.4,49.7,49.9,50.4,51.0,51.5,51.8,52.3,52.5,52.6,53.0,53.9,54.4,54.8,55.4,55.7,56.5,56.8,57.5,58.8,59.0,59.4,60.1,60.6,61.2,61.9,62.7,62.9,66.1,69.6,72.2,76.0]}};
/* ============================================================
   SCORES (v1.3): Strength Score (IPF GL), Run Score (Daniels–Gilbert) with race predictions,
   and HYROX predicted Open finish. Each with the user's percentile for their age and sex,
   (The 30th/60th/90th helpers remain for tests and possible future use.)
   "90th percentile" = better than 90% of the comparison group (stronger, or faster).
   Comparison groups (not the general public):
     Strength: raw, drug-tested powerlifting meet lifters (OpenPowerlifting, public domain), table above.
     Running: race finishers (RunRepeat percentile data, about 35M results, updated Mar 2024), by sex,
              adjusted for age with US 5K medians by age group (2.2M 2024 finishers, Brian Rock for Outside).
     HYROX: Open singles finishers by age group and sex (RoxPace benchmarks, data updated Dec 16, 2026).
   ============================================================ */
const LB_KG=0.45359237;
const SCORE_SET=()=>({hybrid:['strength','run'],lift:['strength'],run:['run'],hyrox:['hyrox']})[PROG]||[];

/* ---------- profile ---------- */
function ageYears(key){
  const d=state.settings.dob;if(!isKey(d))return null;
  const b=pk(d),n=key?pk(key):new Date();
  let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))a--;
  return a;
}
function bwAt(key){   // latest bodyweight on or before the day (lb); if none before, the first one logged
  const b=state.body.filter(x=>x.bw!=null).sort((a,c)=>a.date<c.date?-1:1);if(!b.length)return null;
  let v=b[0];b.forEach(x=>{if(!key||x.date<=key)v=x});return v;
}
function profileMissing(){
  const s=state.settings,m=[];
  if(!isKey(s.dob))m.push('date of birth');if(s.sex!=='M'&&s.sex!=='F')m.push('sex');if(!latestBW())m.push('bodyweight');
  return m;
}
const SEXW=s=>s==='F'?'women':'men';

/* ---------- percentile helpers ---------- */
/* Normal CDF and inverse (Acklam) */
function ncdf(z){const t=1/(1+0.2316419*Math.abs(z)),d=0.3989423*Math.exp(-z*z/2),p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p}
function ninv(p){
  p=Math.min(0.9999,Math.max(0.0001,p));
  const a=[-39.6968302866538,220.946098424521,-275.928510446969,138.357751867269,-30.6647980661472,2.50662827745924],
    b=[-54.4760987982241,161.585836858041,-155.698979859887,66.8013118877197,-13.2806815528857],
    c=[-0.00778489400243029,-0.322396458041136,-2.40075827716184,-2.54973253934373,4.37466414146497,2.93816398269878],
    d=[0.00778469570904146,0.32246712907004,2.445134137143,3.75440866190742];
  const pl=0.02425;let q,r;
  if(p<pl){q=Math.sqrt(-2*Math.log(p));return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
  if(p>1-pl){q=Math.sqrt(-2*Math.log(1-p));return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
  q=p-0.5;r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}
/* Times known at a few "fastest share" points [[share%,minutes],...] (ascending share).
   Interpolate ln(time) linearly in normal-score space; extend the end segments beyond the data. */
function tAtShare(pts,share){
  const Z=pts.map(p=>[ninv(p[0]/100),Math.log(p[1])]),z=ninv(share/100);
  let i=0;while(i<Z.length-2&&z>Z[i+1][0])i++;
  const [z0,y0]=Z[i],[z1,y1]=Z[i+1];return Math.exp(y0+(y1-y0)*(z-z0)/(z1-z0));
}
function shareAtT(pts,t){
  const Z=pts.map(p=>[ninv(p[0]/100),Math.log(p[1])]),y=Math.log(t);
  let i=0;while(i<Z.length-2&&y>Z[i+1][1])i++;
  const [z0,y0]=Z[i],[z1,y1]=Z[i+1];return 100*ncdf(z0+(z1-z0)*(y-y0)/(y1-y0));
}
const pctTxt=p=>{p=Math.round(p);if(p>99)return 'above the 99th';if(p<1)return 'below the 1st';const s=(p%100>=11&&p%100<=13)?'th':({1:'st',2:'nd',3:'rd'}[p%10]||'th');return p+s};
const PCTS=[30,60,90];

/* ---------- Strength Score: IPF GL (classic) from estimated maxes ---------- */
const GL_CO={M:[1199.72839,1025.18162,0.00921],F:[610.32796,1045.59282,0.03048]};
function ipfGL(totalKg,bwKg,sex){const c=GL_CO[sex];if(!c||!(totalKg>0)||!(bwKg>0))return null;return totalKg*100/(c[0]-c[1]*Math.exp(-c[2]*bwKg))}
function glBracket(age){const br=GL_PCT.br;let i=br.findIndex(b=>age>=b[0]&&age<=b[1]);if(i<0)i=age<br[0][0]?0:br.length-1;return i}
function glPctOf(gl,sex,age){
  const i=glBracket(age),p=GL_PCT[sex][i];if(!p)return null;
  if(gl<p[0])return 0.5;if(gl>=p[98])return 99.5;
  for(let q=0;q<98;q++)if(gl<p[q+1])return q+1+(gl-p[q])/(p[q+1]-p[q]);
  return 99;
}
const glAt=(q,sex,age)=>GL_PCT[sex][glBracket(age)][q-1];
/* "All lifters" reference: Strength Level powerlifting-total standards (793,825 totals logged by its users, 2015–2026;
   Beginner/Novice/Intermediate/Advanced/Elite = stronger than 5/20/50/80/95% of lifters at that bodyweight),
   converted to IPF GL. Strength Level gives no age breakdown, so thresholds are scaled by the OpenPowerlifting
   age curve: the bracket's median GL ÷ the median of ages 18–39 (where most logged lifters are). */
const SL_TOT={M:{150:[469,597,747,913,1088],180:[584,725,889,1070,1258],220:[724,880,1060,1257,1460],260:[852,1021,1214,1424,1640]},
              F:{120:[252,341,449,572,703],140:[287,382,496,624,761],180:[349,453,576,714,859],220:[403,514,645,790,943]}};
const SL_P=[5,20,50,80,95];
function slGL(sex,bwLb){   // GL at the 5/20/50/80/95th percentile for this bodyweight, ages 18–39
  const rows=Object.entries(SL_TOT[sex]).map(([b,v])=>[+b,v.map(t=>ipfGL(t*LB_KG,+b*LB_KG,sex))]);
  let i=0;while(i<rows.length-2&&bwLb>rows[i+1][0])i++;
  const [b0,g0]=rows[i],[b1,g1]=rows[i+1],f=(Math.min(Math.max(bwLb,b0-60),b1+60)-b0)/(b1-b0);
  return g0.map((g,k)=>g+(g1[k]-g)*f);
}
function slAgeF(sex,age){const p=GL_PCT[sex],med=i=>p[i]?p[i][49]:null,ref=[1,2,3,4].map(med).filter(x=>x).reduce((a,b,_,A)=>a+b/A.length,0);return med(glBracket(age))/ref}
function allLiftersGL(q,sex,age,bwLb){
  const g=slGL(sex,bwLb).map(x=>x*slAgeF(sex,age)),Z=SL_P.map(p=>ninv(p/100)),z=ninv(q/100);
  let i=0;while(i<Z.length-2&&z>Z[i+1])i++;return g[i]+(g[i+1]-g[i])*(z-Z[i])/(Z[i+1]-Z[i]);
}
function allLiftersPct(gl,sex,age,bwLb){
  const g=slGL(sex,bwLb).map(x=>x*slAgeF(sex,age)),Z=SL_P.map(p=>ninv(p/100));
  let i=0;while(i<g.length-2&&gl>g[i+1])i++;return 100*ncdf(Z[i]+(Z[i+1]-Z[i])*(gl-g[i])/(g[i+1]-g[i]));
}
const glGroup=(sex,age)=>{const b=GL_PCT.br[glBracket(age)];return `${SEXW(sex)} ${b[1]>=100?b[0]+'+':b[0]+'–'+b[1]}`};
const RDL_DL=[1.25,1.35,1.43];   // RDL max × this ≈ deadlift max (RDL ≈ 70–80% of deadlift, 74% middle): coaching estimates, no study
/* Best estimated max (lb) for one exact exercise in the 12 weeks up to a day: sets of 10 reps or fewer, Epley with reps in reserve */
function bestE1(id,key,days){
  key=key||fmtKey(new Date());const k0=fmtKey(addDays(pk(key),-(days||84)));let best=null;
  for(const k of sortedKeys()){
    if(k<k0||k>key)continue;const l=state.logs[k];if(!l||!l.ex||!l.ex[id])continue;
    (l.ex[id].sets||[]).forEach(s=>{if(!s||!s.d)return;const w=num(s.w),r=num(s.r);if(!(w>0)||!(r>=1&&r<=10))return;
      const e=e1rm(w,r,num(s.rpe));if(e&&(!best||e>best.v))best={v:e,key:k,w,r}});
  }
  return best;
}
function rdlRatio(){
  const s=state.settings,r=bestE1('rdl',null,3650),d=bestE1('dl',null,3650);
  if(num(s.dlKnown)>0&&r)return {v:Math.min(1.8,Math.max(1.1,num(s.dlKnown)/r.v)),own:'your known deadlift max'};
  if(r&&d)return {v:Math.min(1.8,Math.max(1.1,d.v/r.v)),own:'your own deadlift and RDL logs'};
  return {v:RDL_DL[1],own:null};
}
function strengthAt(key){
  const sex=state.settings.sex,bw=bwAt(key);
  const sq=bestE1('squat',key),be=bestE1('bench',key);
  let dl=bestE1('dl',key),conv=null;
  if(!dl){const r=bestE1('rdl',key);if(r){const ra=rdlRatio();conv={rdl:r.v,ratio:ra.v,own:ra.own};dl={v:r.v*ra.v,key:r.key,conv:true}}}
  const res={sq,be,dl,conv,bw,missing:[]};
  if(!sq)res.missing.push('Back Squat');if(!be)res.missing.push('Bench Press');if(!dl)res.missing.push(PROG==='hybrid'?'Romanian Deadlift':'Deadlift');
  if(res.missing.length||!bw||!GL_CO[sex])return res;
  const tot=(sq.v+be.v+dl.v)*LB_KG,bwk=bw.bw*LB_KG;
  res.total=sq.v+be.v+dl.v;res.gl=ipfGL(tot,bwk,sex);
  if(conv&&!conv.own){res.lo=ipfGL((sq.v+be.v+conv.rdl*RDL_DL[0])*LB_KG,bwk,sex);res.hi=ipfGL((sq.v+be.v+conv.rdl*RDL_DL[2])*LB_KG,bwk,sex)}
  return res;
}

/* ---------- Run Score: Daniels–Gilbert ---------- */
function dgScore(mins,meters){
  const v=meters/mins,vo2=-4.60+0.182258*v+0.000104*v*v;
  const pct=0.8+0.1894393*Math.exp(-0.012778*mins)+0.2989558*Math.exp(-0.1932605*mins);
  return vo2/pct;
}
function dgTime(score,meters){let lo=meters/1000,hi=meters/30;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(dgScore(m,meters)>score)lo=m;else hi=m}return (lo+hi)/2}
const DIST=[['5K',5000],['10K',10000],['Half',21097.5],['Marathon',42195]];
function runScoreNow(key){
  key=key||fmtKey(new Date());const t=+pk(key),k0=+addDays(pk(key),-183);
  let src=null;raceSources().forEach(s=>{if(s.t<=t&&s.t>=k0&&s.km>=3&&s.km<=43&&(!src||s.t>=src.t))src=s});
  if(src)return {score:dgScore(src.mins,src.km*1000),src,label:src.src==='baseline'?'your pre-plan race result':`your ${fmtShort(new Date(src.t))} ${kmName(src.km)} ${src.src==='test'?(src.tm?'treadmill test':'test'):'race'} (${fmtDur(src.mins)})`};
  const f=parseDur(state.settings.best5k);
  if(f!=null&&f>=12&&f<=60)return {score:dgScore(f,5000),label:`the Best Recent 5K in Settings (${fmtDur(f)})`};
  return null;
}
function runScoreHistory(){return raceSources().filter(s=>s.km>=3&&s.km<=43&&s.src!=='baseline').sort((a,b)=>a.t-b.t).map(s=>({label:fmtShort(new Date(s.t)),v:dgScore(s.mins,s.km*1000),hollow:!!s.tm}))}
/* Race finishers by sex: fastest-share percent → time (min). RunRepeat percentile data. */
const RR={
  '5K':{M:[[1,17.5],[10,23.433],[20,26.067],[30,27.967],[40,29.683],[50,31.467],[60,33.467],[70,35.917],[80,39.35],[90,45.717]],
        F:[[1,21.65],[10,28.4],[20,31.15],[30,33.317],[40,35.35],[50,37.467],[60,39.783],[70,42.6],[80,46.383],[90,52.4]]},
  '10K':{M:[[1,34.4],[10,45.183],[20,49.617],[30,52.467],[40,54.833],[50,57.25],[60,60.033],[70,63.717],[80,69.217],[90,79.35]],
        F:[[1,41.2],[10,53.583],[20,58.017],[30,61.033],[40,63.833],[50,66.9],[60,70.633],[70,75.6],[80,82.767],[90,93.233]]},
  'Half':{M:[[1,78.617],[10,100.583],[20,109.217],[30,115.05],[40,118.267],[50,119.8],[60,129.967],[70,136.517],[80,145.95],[90,162.8]],
        F:[[1,95.917],[10,117.017],[20,125.967],[30,132.417],[40,138.167],[50,144.05],[60,150.733],[70,159.083],[80,170.517],[90,188.35]]},
  'Marathon':{M:[[1,164.3],[10,202.667],[20,220.217],[30,233.117],[40,243.783],[50,254.483],[60,265.55],[70,278.433],[80,295.55],[90,325.433]],
        F:[[1,191.583],[10,229.367],[20,246.967],[30,260.4],[40,271.35],[50,282.15],[60,293.617],[70,307.6],[80,326.667],[90,356.517]]}
};
/* US 5K medians by age group, 2024 (minutes). Age factor = bracket median ÷ all-ages median (RunRepeat 5K). */
const AGE5K={br:[[10,14],[15,18],[19,22],[23,29],[30,39],[40,49],[50,59],[60,69],[70,120]],
  M:[30.633,26.267,28.017,29.683,30.533,31.817,33.067,35.383,39.633],F:[36.317,33.733,34.483,35.433,36.567,38.183,41.083,44.467,47.933]};
function runBracket(age){const br=AGE5K.br;let i=br.findIndex(b=>age>=b[0]&&age<=b[1]);if(i<0)i=age<10?0:br.length-1;return i}
const ageF=(sex,age)=>AGE5K[sex][runBracket(age)]/RR['5K'][sex][5][1];
const runGroup=(sex,age)=>{const b=AGE5K.br[runBracket(age)];return `${SEXW(sex)} ${b[1]>=100?b[0]+'+':b[0]+'–'+b[1]}`};
const runPts=(d,sex,age)=>RR[d][sex].map(([s,t])=>[s,t*ageF(sex,age)]);
const runTimeAt=(d,q,sex,age)=>tAtShare(runPts(d,sex,age),100-q);
const runPctOf=(d,t,sex,age)=>100-shareAtT(runPts(d,sex,age),t);

/* ---------- HYROX predicted Open finish ---------- */
/* Open singles finishers by age group: fastest-share percent → minutes (RoxPace, updated Dec 16, 2026) */
const HX_AGE={br:[[0,24],[25,29],[30,34],[35,39],[40,44],[45,49],[50,54],[55,59],[60,64],[65,69],[70,120]],
  M:[[68.98,76.1,86.55,99.95],[69.12,76.05,85.77,98.5],[69.58,76.5,86.05,98.9],[70.83,77.87,87.55,100.27],[72.45,79.48,89.23,102.25],[74.43,81.57,91.47,104.38],[76.57,84.13,94.22,107.28],[80.03,87.62,98.03,112.12],[81.6,89.08,100.32,115.4],[86.75,93.92,108.3,125.48],[96.52,107.18,118.97,137.23]],
  F:[[78.02,85.5,95.63,109.07],[77.23,84.22,94.12,107.5],[77.45,84.58,94.62,108.57],[78.25,85.53,95.7,109.58],[78.97,86.18,96.27,110.18],[80.08,87.42,98.12,112.2],[82.73,90.17,100.52,114.8],[85.62,93.68,104.83,120.72],[85.02,93.93,106.8,122.43],[94.92,103.57,118.27,135.72],[98.33,115.48,130.5,146.27]]};
const HX_SH=[10,25,50,75];
function hxBracket(age){const br=HX_AGE.br;let i=br.findIndex(b=>age>=b[0]&&age<=b[1]);return i<0?br.length-1:i}
const hxPts=(sex,age)=>HX_AGE[sex][hxBracket(age)].map((t,i)=>[HX_SH[i],t]);
const hxGroup=(sex,age)=>{const b=HX_AGE.br[hxBracket(age)];return `Open ${SEXW(sex)} ${b[0]===0?'16–24':(b[1]>=100?b[0]+'+':b[0]+'–'+b[1])}`};
/* Typical Open station medians (min) and Roxzone, by sex: 82,000+ Open results (RoxUpdates) */
const HX_TYP={M:{hx_ski:4.45,hx_push:2.867,hx_pull:4.683,hx_bbj:5.25,hx_row:4.767,hx_farm:2.033,hx_lunge:5,hx_wb:6.467,rox:6.75},
              F:{hx_ski:5.15,hx_push:2.733,hx_pull:5.483,hx_bbj:6.233,hx_row:5.383,hx_farm:2.167,hx_lunge:4.867,hx_wb:6.133,rox:7.25}};
const HX_RUN_SLOW=1.15;   // HYROX 1 km runs ≈ 10–25% slower than 10K race pace (coaching estimates): 15% used
/* Your own run pace between stations, from race-clock splits on circuit days (last 3 sessions with runs) */
function hxRunPace(){
  const out=[];
  for(const k of sortedKeys()){
    const e=entry(k);if(!e||e.type!=='HYROX')continue;const c=e.log.clock;if(!c||!c.sp||!c.sp.length)continue;
    const segs=hxSegments(e),items=buildLift(e,{core:true,noAlt:true}).filter(x=>x.group==='C');let prev=0,mins=0,km=0;
    c.sp.forEach((t,i)=>{const s=segs[i],d=(t-prev)/60000;prev=t;if(!s||s.k!=='run'||d<=0)return;
      const it=items.find(x=>x.id===s.id),m=num(String(it&&it.reps||'').replace(/[^\d.]/g,''));if(m>=200){mins+=d;km+=m/1000}});
    if(km>=0.4)out.push({key:k,mins,km});
  }
  const last=out.slice(-3);if(last.length<2)return null;
  const km=last.reduce((a,x)=>a+x.km,0);if(km<1)return null;
  const pace=last.reduce((a,x)=>a+x.mins,0)/km;
  return pace>=3&&pace<=12?{pace,n:last.length}:null;   // ignore splits that can't be real running (a missed Split tap)
}
function hyroxPredict(){
  const sex=state.settings.sex;if(!HX_TYP[sex])return null;
  const T=HX_TYP[sex],rs=runScoreNow(),own=hxRunPace();
  let run1k=null,runSrc='';
  if(own){run1k=own.pace;runSrc=`your run splits between stations (last ${own.n} circuits)`}
  else if(rs){run1k=dgTime(rs.score,10000)/10*HX_RUN_SLOW;runSrc=`your Run Score (10K pace + 15% for running between stations), from ${rs.label}`}
  if(run1k==null)return {need:'run'};
  const SS=stationStats(),st=[];let stTot=0,mine=0;
  STATIONS.forEach(s=>{const x=SS.list.find(y=>y.id===s.id),sc=s.scale({reps:10});
    const v=x&&x.avg!=null?x.avg/sc:null,typ=T[s.id],use=v!=null?v:typ;if(v!=null)mine++;
    st.push({id:s.id,name:s.name,v:use,typ,own:v!=null,diff:use-typ});stTot+=use});
  const runs=run1k*8,rox=T.rox,total=runs+stTot+rox;
  return {total,runs,run1k,runSrc,stations:stTot,st,rox,mine};
}

/* ---------- view ---------- */
function scoreTabLabel(){return SCORE_SET().length>1?'Scores':'Score'}
function pctList(rows){return `<ul class="sumlist pctl">${rows.map(r=>`<li>${r}</li>`).join('')}</ul>`}
function more(k,label,body){return `<details class="more" data-k="${k}" ${ui.open&&ui.open[k]?'open':''}><summary>${label}</summary>${body}</details>`}
function viewScores(){
  const set=SCORE_SET(),miss=profileMissing();
  if(miss.length)return `<div class="card"><h3>Add Your Profile</h3><div class="mute" style="margin-top:6px">Scores compare you with people of your age and sex, and the strength score uses bodyweight. Add your ${esc(miss.join(', '))} in Settings → Profile.</div><button class="btn primary" style="margin-top:10px" data-act="openProfile">Open Profile</button></div>`;
  const sex=state.settings.sex,age=ageYears(),C={};
  if(set.includes('strength'))C.strength=strengthCard(sex,age);
  if(set.includes('run'))C.run=runCard(sex,age);
  if(set.includes('hyrox'))C.hyrox=hyroxCard(sex,age);
  let h='';
  if(set.length>1)h+=`<div class="scorerow">${set.map(k=>{const c=C[k];return `<div class="scorebox"><span class="lab">${esc(c.name)}</span><b>${c.val!=null?esc(c.val):'–'}</b><span class="pc">${c.pct!=null?pctTxt(c.pct)+' percentile':'Not enough data'}</span></div>`}).join('')}</div>`;
  h+=set.map(k=>C[k].html).join('');
  h+=`<div class="mute small" style="margin:6px 4px 14px">Percentiles compare you with people who train: lifters who log their lifts, race finishers and HYROX finishers. Between the published points, SUMMIT fills in with a smooth curve. Sources are in Settings → About & User Manual → Scores.</div>`;
  return h;
}
function strengthCard(sex,age){
  const r=strengthAt(fmtKey(new Date())),u='lbs',out={name:'Strength',val:null,pct:null};
  let h=`<div class="card"><h3>Strength Score</h3>`;
  if(r.gl==null){out.html=h+`<div class="empty">Log ${esc(r.missing.join(', '))} (a set of 10 reps or fewer in the last 12 weeks)${r.bw?'':' and your bodyweight'} to get your score.</div></div>`;return out}
  const bwl=r.bw.bw,p=allLiftersPct(r.gl,sex,age,bwl),pm=glPctOf(r.gl,sex,age),grp=glGroup(sex,age);
  out.val=trim(Math.round(r.gl*10)/10);out.pct=p;
  h+=`<div class="bigscore">${out.val}${r.lo!=null?`<span class="mute small"> (${trim(Math.round(r.lo*10)/10)}–${trim(Math.round(r.hi*10)/10)})</span>`:''}</div>
    <div><b>${pctTxt(p)} percentile</b> among lifters (${esc(SEXW(sex))} your age and bodyweight).</div>`;
  let d=`<div class="mute small">IPF GL points: squat + bench + deadlift estimated maxes, adjusted for bodyweight and sex. 100 is world-championship level. Estimated from training sets (Epley formula, sets of 10 reps or fewer), not a meet total.</div>
    <div class="small" style="margin-top:6px">Squat ${Math.round(r.sq.v)} · Bench ${Math.round(r.be.v)} · ${r.conv?`Deadlift equivalent ${Math.round(r.dl.v)} (RDL ${Math.round(r.conv.rdl)} × ${r.conv.ratio.toFixed(2)}${r.conv.own?', '+esc(r.conv.own):''})`:`Deadlift ${Math.round(r.dl.v)}`} · Total ${Math.round(r.total)} ${u} · Bodyweight ${trim(bwl)} ${u} (${esc(fmtShort(pk(r.bw.date)))})</div>
    ${r.conv&&!r.conv.own?'<div class="mute small" style="margin-top:4px">The RDL usually sits at 70–80% of a conventional deadlift, so your score is shown with that range. Add a known deadlift max in Settings → Profile to use your own ratio.</div>':''}
    <div class="mute small" style="margin-top:4px">Among competitive powerlifters (${esc(grp)}): ${pctTxt(pm)} percentile.</div>`;
  const pts=[];CAL.forEach((w,i)=>{const k=keyAt(i,6);if(k>fmtKey(new Date()))return;const x=strengthAt(k);if(x.gl!=null)pts.push({label:shortLabel(w),v:Math.round(x.gl*10)/10})});
  if(pts.length>1)d+=`<div style="margin-top:8px">${lineChart(pts,{fmt:v=>trim(v)})}</div><div class="mute small">Score at the end of each week (best estimated maxes from the 12 weeks before).</div>`;
  out.html=h+more('scS','Details',d)+`</div>`;return out;
}
function runCard(sex,age){
  const rs=runScoreNow(),out={name:'Run',val:null,pct:null};
  let h=`<div class="card"><h3>Run Score</h3>`;
  if(!rs){out.html=h+`<div class="empty">Log a 5K or 10K test, record a race, or add your Best Recent 5K in Settings → Plan.</div></div>`;return out}
  const p=runPctOf('5K',dgTime(rs.score,5000),sex,age),grp=runGroup(sex,age);
  out.val=trim(Math.round(rs.score*10)/10);out.pct=p;
  h+=`<div class="bigscore">${out.val}</div>
    <div><b>${pctTxt(p)} percentile</b> among race finishers (${esc(grp)}).</div>
    <div class="small mute" style="margin-top:2px">From ${esc(rs.label)}.</div>`;
  const row=([n,m])=>{const t=dgTime(rs.score,m);return `<tr><td><b>${n}</b></td><td><b>${fmtDur(t)}</b></td><td class="mute">${pctTxt(runPctOf(n,t,sex,age))} percentile</td></tr>`};
  h+=`<div class="wulab" style="margin-top:12px">Race Predictions</div><table class="predt">${DIST.slice(0,2).map(row).join('')}</table>`;
  let m=`<table class="predt">${DIST.slice(2).map(row).join('')}</table><div class="mute small" style="margin-top:4px">These assume you've trained for the distance; without long runs and matching weekly mileage they're optimistic.</div>`;
  const hist=runScoreHistory();if(hist.length>1)m+=`<div style="margin-top:8px">${lineChart(hist.map(x=>Object.assign({},x,{v:Math.round(x.v*10)/10})),{fmt:v=>trim(v),hollowNote:'treadmill'})}</div><div class="mute small">Run Score from each race and test. Daniels–Gilbert formula.</div>`;
  out.html=h+more('scR','Half, Marathon and Score History',m)+`</div>`;return out;
}
function hyroxCard(sex,age){
  const P=hyroxPredict(),out={name:'HYROX',val:null,pct:null};
  let h=`<div class="card"><h3>HYROX Score: Predicted Open Finish</h3>`;
  if(!P||P.need){out.html=h+`<div class="empty">Add a running result first: log a 5K test, record a race, or add your Best Recent 5K in Settings → Plan. Race-clock splits on circuit days make the prediction your own.</div></div>`;return out}
  const p=100-shareAtT(hxPts(sex,age),P.total),grp=hxGroup(sex,age);
  out.val=fmtDur(P.total);out.pct=p;
  h+=`<div class="bigscore">${out.val}</div>
    <div><b>${pctTxt(p)} percentile</b> among HYROX finishers (${esc(grp)}).</div>
    <div class="hxbar" style="margin-top:10px"><i style="flex:${P.runs}">Runs ${fmtDur(P.runs)}</i><i style="flex:${P.stations}">Stations ${fmtDur(P.stations)}</i><i style="flex:${Math.max(P.rox,10)}">Rox ${fmtDur(P.rox)}</i></div>`;
  const behind=P.st.filter(x=>x.own&&x.diff>0.05).sort((a,b)=>b.diff-a.diff).slice(0,3);
  if(behind.length)h+=`<div class="wulab" style="margin-top:12px">Biggest Time-Savers</div><table>${behind.map(x=>`<tr><td>${esc(x.name)}</td><td>${fmtDur(x.v)}</td><td class="mute">+${fmtDur(x.diff)} vs typical</td></tr>`).join('')}</table>`;
  else h+=`<div class="mute small" style="margin-top:8px">${P.mine?'Every timed station is at or faster than typical.':'Stations use typical Open times until you log race-clock splits on circuit days.'}</div>`;
  const d=`<div class="small">Runs: 8 × 1 km at ${fmtPace(P.run1k)}/km, from ${esc(P.runSrc)}.</div>
    <table style="margin-top:8px"><tr><th>Station</th><th>Predicted</th><th>vs Typical</th></tr>${P.st.map(x=>`<tr><td>${esc(x.name)}${x.own?'':' <span class="mute small">typical</span>'}</td><td>${fmtDur(x.v)}</td><td>${x.own?(x.diff>=0?'+':'−')+fmtDur(Math.abs(x.diff)):'–'}</td></tr>`).join('')}
    <tr><td>Roxzone <span class="mute small">typical</span></td><td>${fmtDur(P.rox)}</td><td>–</td></tr></table>
    <div class="mute small" style="margin-top:6px">${P.mine?`${P.mine} of 8 stations use your race-clock splits, scaled to race distance.`:'No station splits yet.'} Typical = median Open ${SEXW(sex)}. Assumes HYROX Open weights.</div>`;
  out.html=h+more('scH','All Stations and Run Pace',d)+`</div>`;return out;
}
/* ---------- monthly bodyweight prompt (Today) ---------- */
function bwPromptHtml(){
  if(!SCORE_SET().length)return '';
  const miss=profileMissing(),s=state.settings,t=fmtKey(new Date());
  if(isKey(s.bwSnooze)&&s.bwSnooze>t)return '';
  if(miss.length)return `<div class="card"><h3>Set Up Your Scores</h3><div class="mute small" style="margin-top:4px">Add your ${esc(miss.join(', '))} so SUMMIT can score your progress against people your age.</div><div class="row" style="margin-top:10px;gap:8px"><button class="btn primary" data-act="openProfile">Add Profile</button><button class="btn ghost" data-act="bwLater">Later</button></div></div>`;
  const b=bwAt(t);if(!b||daysBetween(b.date,t)<30)return '';
  return `<div class="card"><h3>Monthly Bodyweight</h3><div class="mute small" style="margin-top:4px">Last entry ${trim(b.bw)} lbs on ${esc(fmtShort(pk(b.date)))}. Your Strength Score uses it.</div>
    <div class="row" style="margin-top:10px;gap:8px;align-items:center"><input type="number" inputmode="decimal" step="any" id="bwQuick" placeholder="${trim(b.bw)}" style="max-width:120px"><span class="mute">lbs</span><button class="btn primary" data-act="bwSave">Save</button><button class="btn ghost" data-act="bwLater">Later</button></div></div>`;
}
