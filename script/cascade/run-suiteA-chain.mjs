import {execSync} from 'node:child_process';
execSync('node script/cascade/bell-suiteA.mjs --arm=6 --dts=6 --trials=200 --seed=202',{stdio:'inherit'});
execSync('node script/cascade/bell-suiteA.mjs --arm=4 --dts=4,6 --trials=200 --seed=203',{stdio:'inherit'});
