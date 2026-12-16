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
    ]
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
