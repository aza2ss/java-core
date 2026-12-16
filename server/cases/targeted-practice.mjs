// Private stdin/stdout fixtures; only the first example appears in task data.
export const targetedCases = {
  "tp-long-ledger": [
    [
      "2147483647 2 -3",
      "2147483649\n2147483646"
    ],
    [
      "0 -1 1",
      "-1\n0",
      "negative"
    ],
    [
      "1000000000000 1000000000000 -1000000000000",
      "2000000000000\n1000000000000",
      "boundary"
    ]
  ],
  "tp-truncate-sign": [
    [
      "-3.75",
      "-3\nFRACTION"
    ],
    [
      "-0.00",
      "0\nWHOLE",
      "zero"
    ],
    [
      "1000.0",
      "1000\nWHOLE",
      "boundary"
    ],
    [
      "0.9",
      "0\nFRACTION",
      "boundary"
    ]
  ],
  "tp-scaled-ratio": [
    [
      "5 3",
      "166"
    ],
    [
      "50000000 1",
      "5000000000",
      "boundary"
    ],
    [
      "0 7",
      "0",
      "zero"
    ],
    [
      "1 101",
      "0",
      "boundary"
    ]
  ],
  "tp-courier-base": [
    [
      "4",
      "140\n215"
    ],
    [
      "0",
      "100\n175",
      "zero"
    ],
    [
      "10000",
      "100100\n100175",
      "boundary"
    ]
  ],
  "tp-pass-policy": [
    [
      "MONTH 10",
      "2000"
    ],
    [
      "DAY 10",
      "3000"
    ],
    [
      "MONTH 0",
      "0",
      "zero"
    ],
    [
      "MONTH 6",
      "1800",
      "boundary"
    ],
    [
      "MONTH 7",
      "2000",
      "boundary"
    ]
  ],
  "tp-booking-composite": [
    [
      "DEAL 3",
      "180"
    ],
    [
      "FIX 0",
      "0",
      "zero"
    ],
    [
      "FIX 100",
      "9000",
      "boundary"
    ]
  ],
  "tp-key-contract": [
    [
      "42 42",
      "Key#42\ntrue"
    ],
    [
      "-1 1",
      "Key#-1\nfalse",
      "negative"
    ],
    [
      "0 0",
      "Key#0\ntrue",
      "zero"
    ]
  ],
  "tp-command-recovery": [
    [
      "5 8 peach -3 2.5 7",
      "12\n2"
    ],
    [
      "0",
      "0\n0",
      "empty"
    ],
    [
      "4 2147483648 +2147483647 -2147483648 010",
      "9\n1",
      "boundary"
    ],
    [
      "3 x - x",
      "0\n3",
      "format"
    ],
    [
      "2 2147483647 2147483647",
      "4294967294\n0",
      "boundary"
    ]
  ],
  "tp-domain-debit": [
    [
      "10 3 3 8 7",
      "7\nDENIED\n0\n0"
    ],
    [
      "0 2 0 -3",
      "DENIED\nDENIED\n0",
      "negative"
    ],
    [
      "8 0",
      "8",
      "empty"
    ],
    [
      "1000000000 1 1000000000",
      "0\n0",
      "boundary"
    ]
  ],
  "tp-close-ledger": [
    [
      "A B",
      "+BA"
    ],
    [
      "Z X",
      "+XZ",
      "behavior"
    ],
    [
      "M N",
      "+NM",
      "behavior"
    ]
  ],
  "tp-generic-slot": [
    [
      "pear 72",
      "pear\n72"
    ],
    [
      "box -1",
      "box\n-1",
      "negative"
    ],
    [
      "zero 0",
      "zero\n0",
      "zero"
    ]
  ],
  "tp-file-roundtrip": [
    [
      "3\nhello world\n\nJava",
      "[hello world]\n[]\n[Java]"
    ],
    [
      "0",
      "",
      "empty"
    ],
    [
      "2\nҚазақша\n  padded  ",
      "[Қазақша]\n[  padded  ]",
      "format"
    ]
  ],
  "tp-test-cases": [
    [
      "-3 -2 8",
      "-2"
    ],
    [
      "8 -2 8",
      "8",
      "boundary"
    ],
    [
      "15 7 7",
      "7",
      "boundary"
    ],
    [
      "-2147483648 0 2147483647",
      "0",
      "negative"
    ]
  ],
};
