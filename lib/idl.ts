export const TipJar = {
  "version": "0.1.0",
  "name": "tip_jar",
  "instructions": [
    {
      "name": "initializeTipJar",
      "accounts": [
        { "name": "creator", "isMut": true, "isSigner": true },
        { "name": "tipJar", "isMut": true, "isSigner": false },
        { "name": "systemProgram", "isMut": false, "isSigner": false }
      ],
      "args": [
        { "name": "name", "type": "string" },
        { "name": "description", "type": "string" }
      ]
    },
    {
      "name": "sendTip",
      "accounts": [
        { "name": "tipper", "isMut": true, "isSigner": true },
        { "name": "tipJar", "isMut": true, "isSigner": false },
        { "name": "systemProgram", "isMut": false, "isSigner": false }
      ],
      "args": [
        { "name": "amount", "type": "u64" },
        { "name": "message", "type": { "option": "string" } }
      ]
    },
    {
      "name": "withdrawTips",
      "accounts": [
        { "name": "creator", "isMut": true, "isSigner": true },
        { "name": "tipJar", "isMut": true, "isSigner": false },
        { "name": "systemProgram", "isMut": false, "isSigner": false }
      ],
      "args": [
        { "name": "amount", "type": "u64" }
      ]
    }
  ],
  "accounts": [
    {
      "name": "TipJarAccount",
      "type": {
        "kind": "struct",
        "fields": [
          { "name": "creator", "type": "publicKey" },
          { "name": "name", "type": "string" },
          { "name": "description", "type": "string" },
          { "name": "totalTips", "type": "u64" },
          { "name": "tipCount", "type": "u32" },
          { "name": "bump", "type": "u8" }
        ]
      }
    }
  ],
  "events": [
    {
      "name": "TipReceived",
      "fields": [
        { "name": "tipJar", "type": "publicKey", "index": false },
        { "name": "tipper", "type": "publicKey", "index": false },
        { "name": "amount", "type": "u64", "index": false },
        { "name": "message", "type": { "option": "string" }, "index": false },
        { "name": "timestamp", "type": "i64", "index": false }
      ]
    },
    {
      "name": "TipsWithdrawn",
      "fields": [
        { "name": "tipJar", "type": "publicKey", "index": false },
        { "name": "creator", "type": "publicKey", "index": false },
        { "name": "amount", "type": "u64", "index": false },
        { "name": "timestamp", "type": "i64", "index": false }
      ]
    }
  ],
  "errors": [
    { "code": 6000, "name": "InvalidAmount", "msg": "Tip amount must be greater than 0" },
    { "code": 6001, "name": "InsufficientFunds", "msg": "Insufficient funds in tip jar" }
  ]
};
