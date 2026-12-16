// Server-only input/output fixtures. Do not import this module in browser code.
export const gradedCases = {};
gradedCases["graded-start-preview"] = [["","LOGIN 2026\nREADY"]];
gradedCases["graded-start-time"] = [["480 355","2 5"],["60 60","0 0"],["61 0","1 1"],["10080 0","168 0"]];
gradedCases["graded-start-packing"] = [["007 28 6","ORDER 007\nFULL 4\nLOOSE 4"],["A 0 1","ORDER A\nFULL 0\nLOOSE 0"],["X 100000 1000","ORDER X\nFULL 100\nLOOSE 0"],["B 3 7","ORDER B\nFULL 0\nLOOSE 3"]];
gradedCases["graded-start-mebibytes"] = [["1050625","1 2 1"],["0","0 0 0"],["1048575","0 1023 1023"],["4294967296","4096 0 0"]];
gradedCases["graded-flow-last-stop"] = [["3","1\n2\n3"],["1","1"],["0",""]];
gradedCases["graded-flow-transit"] = [["5 4 0 4 2 3 1 2 5 0","0 1"],["1 2 1 1 0 2","0 2"],["3 0","0 0"],["8 3 0 6 3 6 2 1","5 1"]];
gradedCases["graded-flow-switch-count"] = [["8 0 2 1 0 -3 0 4 -2","3"],["0","0"],["3 0 0 0","0"],["4 -1 0 -4 0","0"]];
gradedCases["graded-methods-triple"] = [["-7","-21"],["0","0"],["1000","3000"]];
gradedCases["graded-methods-passes"] = [["4 0 5 6 100","2000 2"],["0","0 0"],["2 6 5","1300 1"],["2 1 2","360 0"]];
gradedCases["graded-methods-gcd"] = [["84 30","6"],["13 7","1"],["500000000 1000000000","500000000"],["9 9","9"]];
gradedCases["graded-arrays-endpoints"] = [["Java","J a"],["A","A A"],["strings","s s"]];
gradedCases["graded-arrays-range"] = [["6 32 -4 0 -4 11 4 -4 4","-4 0 -4 4"],["0 -1000 1000","NONE"],["4 2 0 2 1 2 2","2 2"],["2 8 9 0 7","NONE"]];
gradedCases["graded-arrays-rotate"] = [["5 7 A B C D E","D E A B C"],["1 1000000000 A","A"],["3 3 X Y Z","X Y Z"],["3 1 00 01 02","02 00 01"]];
gradedCases["graded-oop-separate"] = [["2 7","2 7"],["0 -5","0 -5"],["-1 1","-1 1"]];
gradedCases["graded-oop-lockers"] = [["5 1 LOCK 1 LOCK 2 OPEN 2 LOCK 1 OPEN","OK\nERROR\nERROR\nOK\nOK\nOPEN LOCKED"],["0","OPEN OPEN"],["2 1 LOCK 2 LOCK","OK\nOK\nLOCKED LOCKED"],["2 1 OPEN 2 OPEN","ERROR\nERROR\nOPEN OPEN"]];
gradedCases["graded-oop-membership"] = [["4 BASIC 0 PLUS 0 PLUS 5 PLUS 6","0\n1500\n1500\n1620"],["0",""],["2 BASIC 1000 PLUS 1000","300000\n120900"],["2 BASIC 7 PLUS 4","2100\n1500"]];
gradedCases["graded-collections-safe-total"] = [["invalid 17","17"],["2147483647 2147483647","4294967294"],["2147483648 -5","-5"],["NaN .","0"]];
gradedCases["graded-collections-waiting"] = [["9 JOIN A JOIN B JOIN A CANCEL A JOIN A NEXT NEXT NEXT NEXT","B\nA\nEMPTY\nEMPTY"],["0",""],["5 JOIN a JOIN A CANCEL x NEXT NEXT","a\nA"],["6 JOIN x CANCEL x JOIN x JOIN x NEXT NEXT","x\nEMPTY"]];
gradedCases["graded-collections-top"] = [["7 X Y Y X Z Z X","X 3"],["0","EMPTY"],["4 a A A a","a 2"],["4 A B B C","B 2"]];
gradedCases["graded-exam-power-grid"] = [["8 39 40 0 1 40 40 38 37","3 2"],["0","0 0"],["4 40 41 1000 40","0 0"],["4 39 0 39 1","1 4"],["5 40 39 40 38 40","2 1"]];
gradedCases["graded-exam-credit"] = [["10 2 4 A 4 B 6 A 13 B 1","12 0 2"],["0 0 0","0 0 0"],["2 0 2 A 2 B 2","2 0 0"],["1000000 1000000 2 B 1000000 B 1","2000000 0 1"],["0 7 2 A 1 B 7","7 0 1"]];
gradedCases["graded-exam-worklog"] = [["5 b 2 a 8 b 6 c 0 A 9 8","b 8\na 8\nA 9"],["0 0","EMPTY"],["2 007 0 007 0 0","007 0"],["2 a 1 b 1 2","EMPTY"],["3 x 1000000 y 999999 x 1000000 1000000","x 2000000"]];
gradedCases["graded-start-label-duration"] = [["Java  Core\n125","Java  Core\n2 min 5 sec"],["A\n0","A\n0 min 0 sec"],["Day\n86400","Day\n1440 min 0 sec"],["Timers\n59","Timers\n0 min 59 sec"]];
gradedCases["graded-flow-limit"] = [["5000","YES"],["4999","NO"],["100000","YES"]];
gradedCases["graded-methods-swapped"] = [["20 15","5"],["2 2","0"],["10000 0","10000"]];
gradedCases["graded-arrays-reverse"] = [["3 001 A B","B A 001"],["1 Z","Z"],["3 X X Y","Y X X"]];
gradedCases["graded-oop-battery"] = [["90 15","100"],["0 0","0"],["29 70","99"]];
gradedCases["graded-collections-contains"] = [["3 A b C b","FOUND"],["0 x","MISSING"],["2 a a A","MISSING"]];

gradedCases['graded-exam-credit'].push(['17 0 100 '+Array.from({length:100},(_,i)=>i%2?'B 17':'A 17').join(' '),'17 0 0','state']);
gradedCases['graded-oop-lockers'].push(['8 1 LOCK 2 LOCK 1 OPEN 1 OPEN 2 LOCK 2 OPEN 2 OPEN 1 LOCK','OK\nOK\nOK\nERROR\nERROR\nOK\nERROR\nOK\nLOCKED OPEN','state']);

export const extrasCases={'graded-extras-renewal-date':[
 ['2024-02-28 1','2024-02-29'],
 ['2025-12-31 1','2026-01-01','boundary'],
 ['2000-02-28 2','2000-03-01','boundary'],
 ['1900-02-28 1','1900-03-01','boundary'],
 ['2026-01-01 0','2026-01-01','zero'],
 ['2023-01-01 365','2024-01-01','boundary'],
 ['2099-12-31 366','2101-01-01','boundary']
]};

extrasCases['extension-streams-lab']=[
 ['6 A dev 2 A dev 5 B dev 0 A qa 4 C qa 7 B ops 1','dev 7 1\nops 1 1\nqa 11 2'],
 ['0','EMPTY','empty'],
 ['4 X A 0 Y a 0 X b 0 Z a 0','EMPTY','zero'],
 ['6 x z 1 x a 3 y z 2 x z 3 z a 0 z a 1','a 4 2\nz 6 2','duplicate'],
 ['7 a b 1 A b 2 a A 3 a a 4 a A 0 a Z 10 B A 2','A 5 2\nZ 10 1\na 4 1\nb 3 2','behavior'],
 ['5 U alpha 0 U beta 2 V beta 0 U alpha 1 W beta 5','alpha 1 1\nbeta 7 2','zero'],
 ['100 '+'x max 1000 '.repeat(99)+'x max 1000','max 100000 1','boundary']
];
