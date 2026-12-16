export const cases = {
  "start-a": [
    [
      "",
      "Java"
    ]
  ],
  "start-b": [
    [
      "Ada",
      "Hello, Ada"
    ],
    [
      "Azamat",
      "Hello, Azamat"
    ]
  ],
  "flow-a": [
    [
      "0",
      "EVEN"
    ],
    [
      "-3",
      "ODD"
    ]
  ],
  "flow-b": [
    [
      "6",
      "12"
    ],
    [
      "0",
      "0"
    ],
    [
      "11",
      "30"
    ]
  ],
  "methods-a": [
    [
      "1 2",
      "3"
    ],
    [
      "-3 2",
      "-1"
    ],
    ["-7 -8","-15"],
    ["9 -9","0"],
    ["0 17","17"]
  ],
  "methods-b": [
    [
      "2 8 3",
      "8"
    ],
    [
      "-5 -2 -7",
      "-2"
    ],
    [
      "4 4 4",
      "4"
    ]
  ],
  "arrays-a": [
    [
      "java",
      "4"
    ],
    [
      "x",
      "1"
    ]
  ],
  "arrays-b": [
    [
      "3 2 4 6",
      "12"
    ],
    [
      "1 -7",
      "-7"
    ],
    [
      "4 -1 0 1 0",
      "0"
    ]
  ],
  "oop-a": [
    [
      "",
      "2"
    ]
  ],
  "oop-b": [
    [
      "5 -2",
      "5"
    ],
    [
      "3 7",
      "10"
    ],
    [
      "0 -4",
      "0"
    ]
  ],
  "collections-a": [
    [
      "17",
      "17"
    ],
    [
      "hi",
      "ERROR"
    ],
    [
      "-5",
      "-5"
    ]
  ],
  "collections-b": [
    [
      "4 java oop java Java",
      "3"
    ],
    [
      "0",
      "0"
    ],
    [
      "3 x x x",
      "1"
    ]
  ],
  "library": [
    [
      "4\nADD a\nBORROW a\nCOUNT\nRETURN a\n",
      "OK\nOK\n0\nOK"
    ],
    [
      "5\nRETURN absent\nADD a\nADD a\nCOUNT\nBORROW b\n",
      "ERROR\nOK\nERROR\n1\nERROR"
    ],
    [
      "6\nADD a\nADD b\nBORROW a\nBORROW a\nRETURN a\nCOUNT\n",
      "OK\nOK\nOK\nERROR\nOK\n2"
    ]
  ]
};

cases['methods-b'].push(['9 2 1','9'],['1 2 9','9']);
cases['flow-a'].push(['-4','EVEN'],['3','ODD']);
cases['flow-b'].push(['1','0'],['1000','250500']);
cases.library.push(['5\nADD a\nBORROW a\nADD a\nRETURN a\nCOUNT\n','OK\nOK\nERROR\nOK\n1']);

cases['flow-c']=[['10','33'],['0','0'],['15','60'],['1','0']];
cases['collections-c']=[['5 java oop java git java java','3'],['0 absent','0'],['3 Java java Java java','1']];

Object.assign(cases,{"start-receipt":[["pen 3 120","pen 360"],["book 0 400","book 0"],["bag 100 1000","bag 100000"]],"start-formatted-trip":[["A B 23","A -> B\n23 km"],["Almaty Talgar 0","Almaty -> Talgar\n0 km"],["X Y 1000","X -> Y\n1000 km"]],"flow-delivery-zone":[["8500 5","500"],["9999 6","1200"],["10000 30","0"],["10000 31","UNAVAILABLE"]],"flow-daily-balance":[["4 100 -70 20 -80 50","20 -30"],["0 7","7 7"],["3 0 10 30 40","80 0"]],"methods-parking":[["3 1 30 31","800"],["2 180 181","2400"],["1 1440","1200"]],"methods-sum-digits":[["28 9001","10 10"],["0 1000000","0 1"],["444 109","12 10"]],"arrays-longest-rise":[["7 1 2 3 3 4 5 6","4"],["0","0"],["5 4 3 2 1 0","1"],["4 1 2 3 4","4"]],"arrays-asset-label":[["ABC-09","VALID"],["AB-09","INVALID"],["AbC-09","INVALID"],["ABC-9X","INVALID"]],"oop-two-lamps":[["3 1 2 1","OFF ON"],["0","OFF OFF"],["3 2 2 2","OFF ON"],["1 1","ON OFF"]],"oop-thermostat":[["4 10 29 28 9","OK\nERROR\nOK\nERROR\n28"],["0","20"],["3 -1 9 32","ERROR\nERROR\nERROR\n20"],["2 17 9","OK\nERROR\n17"]],"collections-route-unique":[["6 B A B C A D","B A C D"],["0","EMPTY"],["4 x x x x","x"]],"collections-inventory":[["5 IN a 4 OUT a 5 GET a OUT a 3 GET a","OK\nERROR\n4\nOK\n1"],["3 GET b OUT b 1 GET b","0\nERROR\n0"],["4 IN x 2 IN x 3 OUT x 5 GET x","OK\nOK\nOK\n0"]]});

// Extra private regression scenarios. The third field is a coarse learner-safe topic label.
cases['start-b'].push(['AbCdEfGh','Hello, AbCdEfGh','format'],['x','Hello, x','format'],['seventeen','Hello, seventeen','format']);
cases['arrays-a'].push(['abcDeFGHIJKLMNOPqrstuvwxyz','26','boundary'],['z'.repeat(128),'128','boundary']);
cases['arrays-b'].push(['100 '+'1000 '.repeat(99)+'1000','100000','boundary'],['5 -1000 500 -500 0 300','-700','negative'],['1 0','0','zero']);
cases['oop-b'].push(['1000 1000','2000','boundary'],['-1000 -1','0','negative']);
cases['collections-a'].push(['0','0','zero'],['+27','27','format'],['007','7','format'],
 ['2147483647','2147483647','boundary'],['2147483648','ERROR','boundary'],
 ['-2147483648','-2147483648','boundary'],['-2147483649','ERROR','boundary'],['12.5','ERROR','format'],['12a','ERROR','format']);
cases.library.push(
 ['1\nCOUNT','0','empty'],
 ['8\nCOUNT\nADD Ab\nADD ab\nBORROW Ab\nRETURN ab\nCOUNT\nRETURN Ab\nCOUNT','0\nOK\nOK\nOK\nERROR\n1\nOK\n2','state'],
 ['5\nADD x\nRETURN x\nBORROW x\nRETURN x\nRETURN x','OK\nERROR\nOK\nOK\nERROR','state'],
 ['100\n'+Array.from({length:20},(_,i)=>`ADD b${i}\nBORROW b${i}\nRETURN b${i}\nRETURN b${i}\nCOUNT`).join('\n'),
   Array.from({length:20},(_,i)=>`OK\nOK\nOK\nERROR\n${i+1}`).join('\n'),'boundary']
);
