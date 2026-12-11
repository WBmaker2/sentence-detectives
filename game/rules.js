// Sentence Detectives — pure rules and case data.
// No DOM, no Date, no Math.random. Randomness comes only from the kernel tools.
(() => {
  const CARDS = {
    i:    { id: 'i',    text: '이',    fn: 'subject',   shape: 'circle',   rule: 'K1', allomorph: 'consonant' },
    ga:   { id: 'ga',   text: '가',    fn: 'subject',   shape: 'circle',   rule: 'K1', allomorph: 'vowel' },
    eul:  { id: 'eul',  text: '을',    fn: 'object',    shape: 'square',   rule: 'K2', allomorph: 'consonant' },
    reul: { id: 'reul', text: '를',    fn: 'object',    shape: 'square',   rule: 'K2', allomorph: 'vowel' },
    ege:  { id: 'ege',  text: '에게',  fn: 'recipient', shape: 'triangle', rule: 'K3', allomorph: 'any' },
    do:   { id: 'do',   text: '도',    fn: 'additive',  shape: 'plus',     rule: 'K2', allomorph: 'any' },
    eun:  { id: 'eun',  text: '은',    fn: 'topic',     shape: 'ring',     rule: 'K6', allomorph: 'consonant' },
    neun: { id: 'neun', text: '는',    fn: 'topic',     shape: 'ring',     rule: 'K6', allomorph: 'vowel' },
    jiman:{ id: 'jiman',text: '지만',  fn: 'contrast',  shape: 'leaf',     rule: 'K5', allomorph: 'any' },
    aseo: { id: 'aseo', text: '아서',  fn: 'cause',     shape: 'drop',     rule: 'K5', allomorph: 'any' },
    eoseo:{ id: 'eoseo',text: '어서',  fn: 'cause',     shape: 'drop',     rule: 'K5', allomorph: 'any' },
    ryeogo:{ id: 'ryeogo',text: '려고',fn: 'intent',    shape: 'leaf',     rule: 'K5', allomorph: 'any' },
    nat:  { id: 'nat',  text: '났다',  fn: 'past',      shape: 'clock',    rule: 'K4', allomorph: 'any' },
    nanda:{ id: 'nanda',text: '난다',  fn: 'present',   shape: 'clock',    rule: 'K4', allomorph: 'any' },
    naseo:{ id: 'naseo',text: '나서',  fn: 'cause',     shape: 'drop',     rule: 'K5', allomorph: 'any' },
    nal:  { id: 'nal',  text: '날',    fn: 'future',    shape: 'clock',    rule: 'K4', allomorph: 'any' }
  };

  /* GENERATED CASES:START */
  const CASES = [
    {
      "id": "case-01-fish",
      "chapter": 1,
      "number": 1,
      "titleKey": "case1.title",
      "placeKey": "case1.place",
      "mapKey": "case1.map",
      "scene": "fishshop",
      "kind": "roles",
      "rules": [
        "K1",
        "K2"
      ],
      "cards": [
        "i",
        "ga",
        "eul",
        "reul"
      ],
      "nouns": {
        "cat": {
          "ko": "고양이",
          "key": "noun.cat",
          "final": "vowel"
        },
        "fish": {
          "ko": "물고기",
          "key": "noun.fish",
          "final": "vowel"
        }
      },
      "slots": [
        {
          "id": "subject",
          "role": "subject",
          "noun": "cat",
          "rule": "K1",
          "accept": [
            "subject",
            "object"
          ],
          "truth": [
            "subject"
          ],
          "labelKey": "slot.subject"
        },
        {
          "id": "object",
          "role": "object",
          "noun": "fish",
          "rule": "K2",
          "accept": [
            "subject",
            "object"
          ],
          "truth": [
            "object"
          ],
          "labelKey": "slot.object"
        }
      ],
      "frames": [
        {
          "tokens": [
            {
              "type": "noun",
              "noun": "cat"
            },
            {
              "type": "slot",
              "slot": "subject"
            },
            {
              "type": "noun",
              "noun": "fish",
              "gap": " "
            },
            {
              "type": "slot",
              "slot": "object"
            },
            {
              "type": "text",
              "text": " 먹었다."
            }
          ]
        }
      ],
      "glossKey": "case1.gloss",
      "clues": [
        {
          "id": "paw",
          "key": "case1.clue.paw",
          "scene": "paw",
          "evidence": {
            "agent": "cat"
          }
        },
        {
          "id": "bones",
          "key": "case1.clue.bones",
          "scene": "bones",
          "evidence": {
            "patient": "fish"
          }
        },
        {
          "id": "ledger",
          "key": "case1.clue.ledger",
          "scene": "ledger",
          "evidence": {
            "agent": "cat",
            "noGift": true
          }
        }
      ],
      "witness": "shopkeeper",
      "witnessKey": "noun.shopkeeper",
      "askKey": "case1.ask",
      "barkKey": "case1.bark",
      "suspects": [
        {
          "id": "cat",
          "key": "noun.cat"
        },
        {
          "id": "fish",
          "key": "noun.fish"
        },
        {
          "id": "magpie",
          "key": "noun.magpie"
        }
      ],
      "truth": {
        "agent": "cat",
        "patient": "fish",
        "verdict": "cat"
      },
      "conflicts": [
        {
          "role": "agent",
          "not": "cat",
          "clues": [
            "paw",
            "ledger"
          ]
        },
        {
          "role": "patient",
          "not": "fish",
          "clues": [
            "bones"
          ]
        }
      ],
      "introKeys": [
        "case1.intro.1",
        "case1.intro.2",
        "case1.intro.3"
      ],
      "goalKey": "case1.goal",
      "headlineKey": "case1.headline",
      "wrongHeadlineKey": "case1.wrongHeadline",
      "resultKey": "case1.result",
      "notebook": [
        "K1",
        "K2"
      ],
      "signCard": "ga",
      "frameGloss": {
        "full": [
          "The cat",
          "[who]",
          "the fish",
          "[what]",
          "ate."
        ]
      }
    },
    {
      "id": "case-02-umbrella",
      "chapter": 1,
      "number": 2,
      "titleKey": "case2.title",
      "placeKey": "case2.place",
      "mapKey": "case2.map",
      "scene": "stationery",
      "kind": "roles",
      "rules": [
        "K1",
        "K2",
        "K3"
      ],
      "cards": [
        "i",
        "ga",
        "ege",
        "eul",
        "reul",
        "do"
      ],
      "nouns": {
        "minjun": {
          "ko": "민준이",
          "key": "noun.minjun",
          "final": "vowel"
        },
        "seoyeon": {
          "ko": "서연이",
          "key": "noun.seoyeon",
          "final": "vowel"
        },
        "umbrella": {
          "ko": "우산",
          "key": "noun.umbrella",
          "final": "consonant"
        }
      },
      "people": [
        "minjun",
        "seoyeon",
        "owner"
      ],
      "slots": [
        {
          "id": "subject",
          "role": "subject",
          "noun": "minjun",
          "rule": "K1",
          "accept": [
            "subject",
            "object",
            "recipient"
          ],
          "truth": [
            "subject"
          ],
          "labelKey": "slot.subject"
        },
        {
          "id": "recipient",
          "role": "recipient",
          "noun": "seoyeon",
          "rule": "K3",
          "accept": [
            "subject",
            "object",
            "recipient"
          ],
          "truth": [
            "recipient"
          ],
          "labelKey": "slot.recipient"
        },
        {
          "id": "object",
          "role": "object",
          "noun": "umbrella",
          "rule": "K2",
          "accept": [
            "subject",
            "object"
          ],
          "truth": [
            "object"
          ],
          "labelKey": "slot.object"
        }
      ],
      "frames": [
        {
          "tokens": [
            {
              "type": "noun",
              "noun": "minjun"
            },
            {
              "type": "slot",
              "slot": "subject"
            },
            {
              "type": "noun",
              "noun": "seoyeon",
              "gap": " "
            },
            {
              "type": "slot",
              "slot": "recipient"
            },
            {
              "type": "noun",
              "noun": "umbrella",
              "gap": " "
            },
            {
              "type": "slot",
              "slot": "object"
            },
            {
              "type": "text",
              "text": " 빌려주었다."
            }
          ]
        }
      ],
      "glossKey": "case2.gloss",
      "clues": [
        {
          "id": "nameTag",
          "key": "case2.clue.nameTag",
          "scene": "nameTag",
          "evidence": {
            "agent": "minjun",
            "patient": "umbrella"
          }
        },
        {
          "id": "wetMark",
          "key": "case2.clue.wetMark",
          "scene": "wetMark",
          "evidence": {
            "recipient": "seoyeon",
            "patient": "umbrella"
          }
        },
        {
          "id": "memo",
          "key": "case2.clue.memo",
          "scene": "memo",
          "evidence": {
            "recipient": "seoyeon"
          }
        }
      ],
      "witness": "owner",
      "witnessKey": "noun.owner",
      "askKey": "case2.ask",
      "barkKey": "case2.bark",
      "suspects": [
        {
          "id": "minjun",
          "key": "noun.minjun"
        },
        {
          "id": "seoyeon",
          "key": "noun.seoyeon"
        },
        {
          "id": "owner",
          "key": "noun.owner"
        }
      ],
      "truth": {
        "agent": "minjun",
        "recipient": "seoyeon",
        "patient": "umbrella",
        "verdict": "minjun"
      },
      "conflicts": [
        {
          "role": "agent",
          "not": "minjun",
          "clues": [
            "nameTag"
          ]
        },
        {
          "role": "recipient",
          "not": "seoyeon",
          "clues": [
            "wetMark",
            "memo"
          ]
        },
        {
          "role": "patient",
          "not": "umbrella",
          "clues": [
            "nameTag"
          ]
        }
      ],
      "introKeys": [
        "case2.intro.1",
        "case2.intro.2",
        "case2.intro.3"
      ],
      "goalKey": "case2.goal",
      "headlineKey": "case2.headline",
      "wrongHeadlineKey": "case2.wrongHeadline",
      "resultKey": "case2.result",
      "notebook": [
        "K3"
      ],
      "frameGloss": {
        "full": [
          "Minjun",
          "[who]",
          "Seoyeon",
          "[to whom]",
          "the umbrella",
          "[what]",
          "lent."
        ]
      }
    },
    {
      "id": "case-03-picnic",
      "chapter": 1,
      "number": 3,
      "titleKey": "case3.title",
      "placeKey": "case3.place",
      "mapKey": "case3.map",
      "scene": "schoolyard",
      "kind": "relation",
      "rules": [
        "K5"
      ],
      "cards": [
        "jiman",
        "aseo",
        "eoseo",
        "ryeogo"
      ],
      "nouns": {
        "rain": {
          "ko": "비",
          "key": "noun.rain",
          "final": null
        },
        "picnic": {
          "ko": "소풍",
          "key": "noun.picnic",
          "final": null
        }
      },
      "slots": [
        {
          "id": "relation",
          "role": "relation",
          "noun": "rain",
          "rule": "K5",
          "accept": [
            "contrast",
            "cause"
          ],
          "truth": [
            "contrast"
          ],
          "labelKey": "slot.relation"
        }
      ],
      "frames": [
        {
          "tokens": [
            {
              "type": "text",
              "text": "비가 왔"
            },
            {
              "type": "slot",
              "slot": "relation"
            },
            {
              "type": "text",
              "text": " 소풍을 갔다."
            }
          ]
        }
      ],
      "glossKey": "case3.gloss",
      "clues": [
        {
          "id": "mat",
          "key": "case3.clue.mat",
          "scene": "mat",
          "evidence": {
            "picnic": true
          }
        },
        {
          "id": "photo",
          "key": "case3.clue.photo",
          "scene": "photo",
          "evidence": {
            "picnic": true
          }
        },
        {
          "id": "diary",
          "key": "case3.clue.diary",
          "scene": "diary",
          "evidence": {
            "relation": "contrast"
          }
        }
      ],
      "witness": "teacher",
      "witnessKey": "noun.teacher",
      "askKey": "case3.ask",
      "barkKey": "case3.bark",
      "suspects": [
        {
          "id": "contrast",
          "key": "suspect.contrast"
        },
        {
          "id": "cause",
          "key": "suspect.cause"
        },
        {
          "id": "none",
          "key": "suspect.none"
        }
      ],
      "truth": {
        "relation": "contrast",
        "verdict": "contrast"
      },
      "conflicts": [
        {
          "role": "relation",
          "not": "contrast",
          "clues": [
            "diary",
            "photo"
          ]
        }
      ],
      "introKeys": [
        "case3.intro.1",
        "case3.intro.2",
        "case3.intro.3"
      ],
      "goalKey": "case3.goal",
      "headlineKey": "case3.headline",
      "wrongHeadlineKey": "case3.wrongHeadline",
      "resultKey": "case3.result",
      "notebook": [
        "K5"
      ],
      "frameGloss": {
        "fixed": [
          "The rain came ... we went on the picnic."
        ]
      }
    },
    {
      "id": "case-04-promise",
      "chapter": 1,
      "number": 4,
      "titleKey": "case4.title",
      "placeKey": "case4.place",
      "mapKey": "case4.map",
      "scene": "library",
      "kind": "tense",
      "rules": [
        "K4"
      ],
      "cards": [
        "nat",
        "nanda",
        "naseo",
        "nal"
      ],
      "nouns": {
        "promise": {
          "ko": "약속",
          "key": "noun.promise",
          "final": null
        }
      },
      "slots": [
        {
          "id": "tense",
          "role": "tense",
          "noun": "promise",
          "rule": "K4",
          "accept": [
            "past",
            "present"
          ],
          "truth": [
            "past"
          ],
          "labelKey": "slot.tense"
        }
      ],
      "frames": [
        {
          "tokens": [
            {
              "type": "text",
              "text": "어제 만"
            },
            {
              "type": "slot",
              "slot": "tense"
            },
            {
              "type": "text",
              "text": "."
            }
          ]
        }
      ],
      "glossKey": "case4.gloss",
      "clues": [
        {
          "id": "loan",
          "key": "case4.clue.loan",
          "scene": "loan",
          "evidence": {
            "tense": "past"
          }
        },
        {
          "id": "clock",
          "key": "case4.clue.clock",
          "scene": "clock",
          "evidence": {
            "now": true
          }
        },
        {
          "id": "photo",
          "key": "case4.clue.photo",
          "scene": "photo",
          "evidence": {
            "tense": "past"
          }
        }
      ],
      "witness": "librarian",
      "witnessKey": "noun.librarian",
      "askKey": "case4.ask",
      "barkKey": "case4.bark",
      "suspects": [
        {
          "id": "past",
          "key": "suspect.past"
        },
        {
          "id": "present",
          "key": "suspect.present"
        },
        {
          "id": "never",
          "key": "suspect.never"
        }
      ],
      "truth": {
        "tense": "past",
        "verdict": "past"
      },
      "conflicts": [
        {
          "role": "tense",
          "not": "past",
          "clues": [
            "loan",
            "photo"
          ]
        }
      ],
      "introKeys": [
        "case4.intro.1",
        "case4.intro.2",
        "case4.intro.3"
      ],
      "goalKey": "case4.goal",
      "headlineKey": "case4.headline",
      "wrongHeadlineKey": "case4.wrongHeadline",
      "resultKey": "case4.result",
      "notebook": [
        "K4"
      ],
      "frameGloss": {
        "fixed": [
          "Yesterday ... met."
        ]
      }
    },
    {
      "id": "case-05-library",
      "chapter": 1,
      "number": 5,
      "titleKey": "case5.title",
      "placeKey": "case5.place",
      "mapKey": "case5.map",
      "scene": "libraryNight",
      "kind": "contrast",
      "rules": [
        "K6",
        "K1",
        "K2"
      ],
      "cards": [
        "i",
        "ga",
        "eun",
        "neun",
        "eul",
        "reul",
        "ege",
        "jiman"
      ],
      "nouns": {
        "cat": {
          "ko": "고양이",
          "key": "noun.cat",
          "final": "vowel"
        },
        "magpie": {
          "ko": "까치",
          "key": "noun.magpie",
          "final": "vowel"
        },
        "book": {
          "ko": "책",
          "key": "noun.book",
          "final": "consonant"
        }
      },
      "people": [
        "cat",
        "magpie",
        "librarian"
      ],
      "slots": [
        {
          "id": "cat-topic",
          "role": "topic",
          "noun": "cat",
          "rule": "K6",
          "accept": [
            "topic",
            "subject"
          ],
          "truth": [
            "topic"
          ],
          "labelKey": "slot.defend"
        },
        {
          "id": "magpie-subject",
          "role": "subject",
          "noun": "magpie",
          "rule": "K1",
          "accept": [
            "subject",
            "topic"
          ],
          "truth": [
            "subject",
            "topic"
          ],
          "labelKey": "slot.accuse"
        },
        {
          "id": "book-object",
          "role": "object",
          "noun": "book",
          "rule": "K2",
          "accept": [
            "subject",
            "object"
          ],
          "truth": [
            "object"
          ],
          "labelKey": "slot.object"
        }
      ],
      "frames": [
        {
          "tokens": [
            {
              "type": "noun",
              "noun": "cat"
            },
            {
              "type": "slot",
              "slot": "cat-topic"
            },
            {
              "type": "text",
              "text": " 책을 찢지 않았다."
            }
          ]
        },
        {
          "tokens": [
            {
              "type": "noun",
              "noun": "magpie"
            },
            {
              "type": "slot",
              "slot": "magpie-subject"
            },
            {
              "type": "noun",
              "noun": "book",
              "gap": " "
            },
            {
              "type": "slot",
              "slot": "book-object"
            },
            {
              "type": "text",
              "text": " 찢었다."
            }
          ]
        }
      ],
      "glossKey": "case5.gloss",
      "clues": [
        {
          "id": "paw",
          "key": "case5.clue.paw",
          "scene": "paw",
          "evidence": {
            "defended": "cat"
          }
        },
        {
          "id": "footprint",
          "key": "case5.clue.footprint",
          "scene": "footprint",
          "evidence": {
            "agent": "magpie"
          }
        },
        {
          "id": "feather",
          "key": "case5.clue.feather",
          "scene": "feather",
          "evidence": {
            "agent": "magpie",
            "patient": "book"
          }
        }
      ],
      "witness": "librarian",
      "witnessKey": "noun.librarian",
      "askKey": "case5.ask",
      "barkKey": "case5.bark",
      "suspects": [
        {
          "id": "cat",
          "key": "noun.cat"
        },
        {
          "id": "magpie",
          "key": "noun.magpie"
        },
        {
          "id": "librarian",
          "key": "noun.librarian"
        }
      ],
      "truth": {
        "defended": "cat",
        "agent": "magpie",
        "patient": "book",
        "verdict": "magpie"
      },
      "conflicts": [
        {
          "role": "defended",
          "not": "cat",
          "clues": [
            "paw"
          ]
        },
        {
          "role": "agent",
          "not": "magpie",
          "clues": [
            "footprint",
            "feather"
          ]
        },
        {
          "role": "patient",
          "not": "book",
          "clues": [
            "feather"
          ]
        }
      ],
      "introKeys": [
        "case5.intro.1",
        "case5.intro.2",
        "case5.intro.3"
      ],
      "goalKey": "case5.goal",
      "headlineKey": "case5.headline",
      "wrongHeadlineKey": "case5.wrongHeadline",
      "resultKey": "case5.result",
      "notebook": [
        "K6"
      ],
      "frameGloss": {
        "fixed": [
          "The cat ... did not tear the book.",
          "The magpie ... tore the book."
        ]
      }
    },
    {
      "id": "case-06-newspaper",
      "chapter": 2,
      "number": 6,
      "titleKey": "case6.title",
      "placeKey": "case6.place",
      "mapKey": "case6.map",
      "scene": "newsroom",
      "kind": "contrast",
      "rules": [
        "K1",
        "K2",
        "K6"
      ],
      "cards": [
        "i",
        "ga",
        "eun",
        "neun",
        "eul",
        "reul"
      ],
      "nouns": {
        "cat": {
          "ko": "고양이",
          "key": "noun.cat",
          "final": "vowel"
        },
        "magpie": {
          "ko": "까치",
          "key": "noun.magpie",
          "final": "vowel"
        },
        "book": {
          "ko": "책",
          "key": "noun.book",
          "final": "consonant"
        }
      },
      "slots": [
        {
          "id": "cat-topic",
          "role": "topic",
          "noun": "cat",
          "rule": "K6",
          "accept": [
            "topic",
            "subject"
          ],
          "truth": [
            "topic"
          ],
          "labelKey": "slot.defend"
        },
        {
          "id": "magpie-subject",
          "role": "subject",
          "noun": "magpie",
          "rule": "K1",
          "accept": [
            "subject",
            "topic"
          ],
          "truth": [
            "subject"
          ],
          "labelKey": "slot.accuse"
        },
        {
          "id": "book-object",
          "role": "object",
          "noun": "book",
          "rule": "K2",
          "accept": [
            "subject",
            "object"
          ],
          "truth": [
            "object"
          ],
          "labelKey": "slot.object"
        }
      ],
      "frames": [
        {
          "tokens": [
            {
              "type": "noun",
              "noun": "cat"
            },
            {
              "type": "slot",
              "slot": "cat-topic"
            },
            {
              "type": "text",
              "text": " 책을 찢지 않았다."
            }
          ]
        },
        {
          "tokens": [
            {
              "type": "noun",
              "noun": "magpie"
            },
            {
              "type": "slot",
              "slot": "magpie-subject"
            },
            {
              "type": "noun",
              "noun": "book",
              "gap": " "
            },
            {
              "type": "slot",
              "slot": "book-object"
            },
            {
              "type": "text",
              "text": " 찢었다."
            }
          ]
        }
      ],
      "glossKey": "case6.gloss",
      "frameGloss": {
        "fixed": [
          "The cat ... did not tear the book.",
          "The magpie ... tore the book."
        ]
      },
      "clues": [
        {
          "id": "cleanPaws",
          "key": "case6.clue.cleanPaws",
          "scene": "cleanPaws",
          "evidence": {
            "defended": "cat"
          }
        },
        {
          "id": "feather",
          "key": "case6.clue.feather",
          "scene": "feather",
          "evidence": {
            "agent": "magpie",
            "patient": "book"
          }
        },
        {
          "id": "memo",
          "key": "case6.clue.memo",
          "scene": "memo",
          "evidence": {
            "agent": "magpie"
          }
        }
      ],
      "witness": "editor",
      "witnessKey": "noun.editor",
      "askKey": "case6.ask",
      "barkKey": "case6.bark",
      "suspects": [
        {
          "id": "cat",
          "key": "noun.cat"
        },
        {
          "id": "magpie",
          "key": "noun.magpie"
        },
        {
          "id": "editor",
          "key": "noun.editor"
        }
      ],
      "truth": {
        "defended": "cat",
        "agent": "magpie",
        "patient": "book",
        "verdict": "magpie"
      },
      "conflicts": [
        {
          "role": "defended",
          "not": "cat",
          "clues": [
            "cleanPaws"
          ]
        },
        {
          "role": "agent",
          "not": "magpie",
          "clues": [
            "feather",
            "memo"
          ]
        },
        {
          "role": "patient",
          "not": "book",
          "clues": [
            "feather"
          ]
        }
      ],
      "introKeys": [
        "case6.intro.1",
        "case6.intro.2",
        "case6.intro.3"
      ],
      "goalKey": "case6.goal",
      "headlineKey": "case6.headline",
      "wrongHeadlineKey": "case6.wrongHeadline",
      "resultKey": "case6.result",
      "notebook": [
        "K6"
      ]
    },
    {
      "id": "case-07-call",
      "chapter": 2,
      "number": 7,
      "titleKey": "case7.title",
      "placeKey": "case7.place",
      "mapKey": "case7.map",
      "scene": "stationeryFront",
      "kind": "roles",
      "rules": [
        "K1",
        "K2",
        "K3"
      ],
      "cards": [
        "i",
        "ga",
        "eul",
        "reul",
        "ege",
        "do"
      ],
      "nouns": {
        "minjun": {
          "ko": "민준이",
          "key": "noun.minjun",
          "final": "vowel"
        },
        "seoyeon": {
          "ko": "서연이",
          "key": "noun.seoyeon",
          "final": "vowel"
        }
      },
      "slots": [
        {
          "id": "subject",
          "role": "subject",
          "noun": "minjun",
          "rule": "K1",
          "accept": [
            "subject",
            "object"
          ],
          "truth": [
            "subject"
          ],
          "labelKey": "slot.subject"
        },
        {
          "id": "object",
          "role": "object",
          "noun": "seoyeon",
          "rule": "K2",
          "accept": [
            "subject",
            "object"
          ],
          "truth": [
            "object"
          ],
          "labelKey": "slot.object"
        }
      ],
      "frames": [
        {
          "tokens": [
            {
              "type": "noun",
              "noun": "minjun"
            },
            {
              "type": "slot",
              "slot": "subject"
            },
            {
              "type": "noun",
              "noun": "seoyeon",
              "gap": " "
            },
            {
              "type": "slot",
              "slot": "object"
            },
            {
              "type": "text",
              "text": " 불렀다."
            }
          ]
        }
      ],
      "glossKey": "case7.gloss",
      "frameGloss": {
        "full": [
          "Minjun",
          "[who]",
          "Seoyeon",
          "[what]",
          "called."
        ]
      },
      "clues": [
        {
          "id": "footsteps",
          "key": "case7.clue.footsteps",
          "scene": "footsteps",
          "evidence": {
            "agent": "minjun"
          }
        },
        {
          "id": "note",
          "key": "case7.clue.note",
          "scene": "note",
          "evidence": {
            "patient": "seoyeon"
          }
        },
        {
          "id": "witness",
          "key": "case7.clue.witness",
          "scene": "witness",
          "evidence": {
            "agent": "minjun"
          }
        }
      ],
      "witness": "witness",
      "witnessKey": "noun.witness",
      "askKey": "case7.ask",
      "barkKey": "case7.bark",
      "suspects": [
        {
          "id": "minjun",
          "key": "noun.minjun"
        },
        {
          "id": "seoyeon",
          "key": "noun.seoyeon"
        },
        {
          "id": "nobody",
          "key": "suspect.nobody"
        }
      ],
      "truth": {
        "agent": "minjun",
        "patient": "seoyeon",
        "verdict": "minjun"
      },
      "conflicts": [
        {
          "role": "agent",
          "not": "minjun",
          "clues": [
            "footsteps",
            "witness"
          ]
        },
        {
          "role": "patient",
          "not": "seoyeon",
          "clues": [
            "note"
          ]
        }
      ],
      "introKeys": [
        "case7.intro.1",
        "case7.intro.2",
        "case7.intro.3"
      ],
      "goalKey": "case7.goal",
      "headlineKey": "case7.headline",
      "wrongHeadlineKey": "case7.wrongHeadline",
      "resultKey": "case7.result",
      "notebook": [
        "K3"
      ]
    },
    {
      "id": "case-08-letter",
      "chapter": 2,
      "number": 8,
      "titleKey": "case8.title",
      "placeKey": "case8.place",
      "mapKey": "case8.map",
      "scene": "postoffice",
      "kind": "letter",
      "rules": [
        "K1",
        "K2",
        "K3",
        "K5",
        "K6"
      ],
      "cards": [
        "i",
        "ga",
        "eun",
        "neun",
        "eul",
        "reul",
        "ege",
        "jiman",
        "aseo"
      ],
      "nouns": {
        "magpie": {
          "ko": "까치",
          "key": "noun.magpie",
          "final": "vowel"
        },
        "cat": {
          "ko": "고양이",
          "key": "noun.cat",
          "final": "vowel"
        },
        "letter": {
          "ko": "편지",
          "key": "noun.letter",
          "final": "vowel"
        },
        "rain": {
          "ko": "비",
          "key": "noun.rain",
          "final": null
        }
      },
      "slots": [
        {
          "id": "subject",
          "role": "subject",
          "noun": "magpie",
          "rule": "K1",
          "accept": [
            "subject"
          ],
          "truth": [
            "subject"
          ],
          "labelKey": "slot.subject"
        },
        {
          "id": "recipient",
          "role": "recipient",
          "noun": "cat",
          "rule": "K3",
          "accept": [
            "recipient"
          ],
          "truth": [
            "recipient"
          ],
          "labelKey": "slot.recipient"
        },
        {
          "id": "topic",
          "role": "topic",
          "noun": "cat",
          "rule": "K6",
          "accept": [
            "topic"
          ],
          "truth": [
            "topic"
          ],
          "labelKey": "slot.defend"
        },
        {
          "id": "object",
          "role": "object",
          "noun": "letter",
          "rule": "K2",
          "accept": [
            "object"
          ],
          "truth": [
            "object"
          ],
          "labelKey": "slot.object"
        },
        {
          "id": "relation",
          "role": "relation",
          "noun": "rain",
          "rule": "K5",
          "accept": [
            "contrast",
            "cause"
          ],
          "truth": [
            "contrast"
          ],
          "labelKey": "slot.relation"
        }
      ],
      "frames": [
        {
          "tokens": [
            {
              "type": "text",
              "text": "어제 "
            },
            {
              "type": "noun",
              "noun": "magpie"
            },
            {
              "type": "slot",
              "slot": "subject"
            },
            {
              "type": "text",
              "text": " "
            },
            {
              "type": "noun",
              "noun": "cat"
            },
            {
              "type": "slot",
              "slot": "recipient"
            },
            {
              "type": "text",
              "text": " 편지를 보냈다."
            }
          ]
        },
        {
          "tokens": [
            {
              "type": "noun",
              "noun": "cat"
            },
            {
              "type": "slot",
              "slot": "topic"
            },
            {
              "type": "noun",
              "noun": "letter",
              "gap": " "
            },
            {
              "type": "slot",
              "slot": "object"
            },
            {
              "type": "text",
              "text": " 읽지 않았다."
            }
          ]
        },
        {
          "tokens": [
            {
              "type": "text",
              "text": "비가 왔"
            },
            {
              "type": "slot",
              "slot": "relation"
            },
            {
              "type": "text",
              "text": " 우체국에 갔다."
            }
          ]
        }
      ],
      "glossKey": "case8.gloss",
      "frameGloss": {
        "fixed": [
          "Yesterday the magpie sent the cat a letter.",
          "The cat ... did not read the letter.",
          "The rain came ... went to the post office."
        ]
      },
      "clues": [
        {
          "id": "envelope",
          "key": "case8.clue.envelope",
          "scene": "envelope",
          "evidence": {
            "agent": "magpie"
          }
        },
        {
          "id": "ink",
          "key": "case8.clue.ink",
          "scene": "ink",
          "evidence": {
            "defended": "cat"
          }
        },
        {
          "id": "notebook",
          "key": "case8.clue.notebook",
          "scene": "notebook",
          "evidence": {
            "relation": "contrast"
          }
        }
      ],
      "witness": "postman",
      "witnessKey": "noun.postman",
      "askKey": "case8.ask",
      "barkKey": "case8.bark",
      "suspects": [
        {
          "id": "magpie",
          "key": "noun.magpie"
        },
        {
          "id": "cat",
          "key": "noun.cat"
        },
        {
          "id": "postman",
          "key": "noun.postman"
        }
      ],
      "truth": {
        "agent": "magpie",
        "recipient": "cat",
        "defended": "cat",
        "patient": "letter",
        "relation": "contrast",
        "verdict": "magpie"
      },
      "conflicts": [
        {
          "role": "agent",
          "not": "magpie",
          "clues": [
            "envelope"
          ]
        },
        {
          "role": "defended",
          "not": "cat",
          "clues": [
            "ink"
          ]
        },
        {
          "role": "relation",
          "not": "contrast",
          "clues": [
            "notebook"
          ]
        }
      ],
      "introKeys": [
        "case8.intro.1",
        "case8.intro.2",
        "case8.intro.3"
      ],
      "goalKey": "case8.goal",
      "headlineKey": "case8.headline",
      "wrongHeadlineKey": "case8.wrongHeadline",
      "resultKey": "case8.result",
      "notebook": [
        "K5"
      ],
      "people": [
        "magpie",
        "cat",
        "postman"
      ]
    }
  ];
  /* GENERATED CASES:END */

  const CASES_BY_ID = {};
  for (const c of CASES) CASES_BY_ID[c.id] = c;

  // A neutral K6 lesson shown after case 4 and before the case 5 test.
  // It teaches contrast with a different scene so the library case stays a test.
  const LESSON = {
    id: 'teach-k6',
    rule: 'K6',
    cards: ['eun', 'neun', 'i', 'ga'],
    nouns: {
      cat: { ko: '고양이', final: 'vowel' },
      magpie: { ko: '까치', final: 'vowel' }
    },
    slots: [
      { id: 'cat', noun: 'cat', accept: ['topic'], final: 'vowel', labelKey: 'lesson.slot.cat' },
      { id: 'magpie', noun: 'magpie', accept: ['subject'], final: 'vowel', labelKey: 'lesson.slot.magpie' }
    ],
    example: '고양이는 창가에 앉았다. 까치는 책장에 앉았다.'
  };

  // A generic example for each rule. These never use the current case's words.
  const HINT_EXAMPLES = {
    K1: '강아지가 공을 쫓았다.',
    K2: '서연이가 책을 읽었다.',
    K3: '할머니가 아이에게 책을 주었다.',
    K4: '어제 만났다. 오늘 만난다.',
    K5: '눈이 와서 학교에 가지 않았다.',
    K6: '민준이는 가지 않았다. 서연이가 갔다.'
  };
  const HINT_ROLE_KEYS = {
    subject: 'hint.role.subject',
    object: 'hint.role.object',
    recipient: 'hint.role.recipient',
    topic: 'hint.role.topic',
    relation: 'hint.role.relation',
    tense: 'hint.role.tense',
    defend: 'hint.role.defend',
    accuse: 'hint.role.accuse'
  };

  function caseOf(S) { return CASES[S.caseIndex] || CASES[0]; }
  function cardOf(id) { return CARDS[id] || null; }

  function shuffle(list, t) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = t.int(0, i);
      const x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }

  function loadCase(S, index, phase, t) {
    const c = CASES[index];
    S.caseIndex = index;
    S.phase = phase;
    S.mapChapter = c.chapter || S.mapChapter || 1;
    S.hintLevel = 0;
    const clueIds = c.clues.map((x) => x.id);
    const suspectIds = c.suspects.map((x) => x.id);
    S.case = {
      id: c.id,
      clues: [],
      askUsed: S.askAllowed === false,
      slots: {},
      selectedSlot: null,
      verdictOpen: false,
      attempts: S.maxAttempts || 3,
      replays: 0,
      lastReplay: null,
      wrongVerdicts: 0,
      order: shuffle(c.cards, t),
      clueOrder: shuffle(clueIds, t),
      suspectOrder: shuffle(suspectIds, t)
    };
  }

  function slotOf(c, id) { return (c.slots || []).find((s) => s.id === id) || null; }
  function slotFinal(c, slot) {
    const noun = c.nouns && c.nouns[slot.noun];
    return noun && noun.final ? noun.final : null;
  }
  function truthCardsOf(c, slot) {
    const final = slotFinal(c, slot);
    return (c.cards || []).filter((id) => {
      const card = CARDS[id];
      if (!card || !slot.truth.includes(card.fn)) return false;
      if (final && card.allomorph && card.allomorph !== 'any' && card.allomorph !== final) return false;
      return true;
    });
  }
  function usedCards(S) {
    const used = {};
    for (const id of Object.keys(S.case.slots)) used[S.case.slots[id]] = true;
    return used;
  }

  function sentenceOf(S) {
    const c = caseOf(S);
    let out = '';
    c.frames.forEach((frame, fi) => {
      if (fi > 0) out += ' ';
      for (const token of frame.tokens) {
        if (token.type === 'noun') out += (token.gap || '') + c.nouns[token.noun].ko;
        else if (token.type === 'slot') {
          const cardId = S.case.slots[token.slot];
          out += cardId ? CARDS[cardId].text : '□';
        } else out += token.text;
      }
    });
    return out;
  }

  function evaluate(S) {
    const c = caseOf(S);
    const assigned = {};
    let filled = 0;
    let valid = true;
    for (const slot of c.slots) {
      const cardId = S.case.slots[slot.id];
      if (!cardId) { valid = false; continue; }
      filled += 1;
      const card = CARDS[cardId];
      if (!card || !slot.accept.includes(card.fn)) valid = false;
      const final = slotFinal(c, slot);
      if (card && final && card.allomorph && card.allomorph !== 'any' && card.allomorph !== final) valid = false;
      assigned[slot.id] = { slot, card };
    }
    const ev = { agents: [], patients: [], recipients: [], relations: [], tenses: [], topics: [] };
    for (const slot of c.slots) {
      const a = assigned[slot.id];
      if (!a) continue;
      const fn = a.card.fn;
      if (fn === 'subject') ev.agents.push(slot.noun);
      else if (fn === 'object') ev.patients.push(slot.noun);
      else if (fn === 'recipient') {
        if (!(c.people || []).includes(slot.noun)) valid = false;
        ev.recipients.push(slot.noun);
      }
      else if (fn === 'topic') ev.topics.push(slot.noun);
      else if (fn === 'contrast' || fn === 'cause') ev.relations.push(fn);
      else if (fn === 'past' || fn === 'present') ev.tenses.push(fn);
      else valid = false;
    }
    ev.agent = ev.agents[0];
    ev.patient = ev.patients[0];
    ev.recipient = ev.recipients[0];
    ev.relation = ev.relations[0];
    ev.tense = ev.tenses[0];

    if (c.kind === 'roles') {
      if (ev.agents.length !== 1 || ev.patients.length !== 1) valid = false;
      if (c.truth.recipient && ev.recipients.length !== 1) valid = false;
      if (!c.truth.recipient && ev.recipients.length) valid = false;
    } else if (c.kind === 'relation') {
      if (ev.relations.length !== 1) valid = false;
    } else if (c.kind === 'tense') {
      if (ev.tenses.length !== 1) valid = false;
    } else if (c.kind === 'contrast') {
      if (ev.patients.length !== 1) valid = false;
      if (ev.recipients.length) valid = false;
      const catCard = assigned['cat-topic'] && assigned['cat-topic'].card;
      const magpieCard = assigned['magpie-subject'] && assigned['magpie-subject'].card;
      if (catCard && catCard.fn === 'topic') ev.defended = 'cat';
      if (catCard && catCard.fn === 'subject') { ev.accused = 'cat'; ev.agent = 'cat'; }
      else if (magpieCard && (magpieCard.fn === 'subject' || magpieCard.fn === 'topic')) ev.agent = 'magpie';
      else if (ev.agents.length) ev.agent = ev.agents[0];
    } else if (c.kind === 'letter') {
      if (ev.agents.length !== 1 || ev.patients.length !== 1 || ev.recipients.length !== 1 || ev.topics.length !== 1 || ev.relations.length !== 1) valid = false;
      ev.defended = ev.topics[0];
    }

    if (filled < c.slots.length) valid = false;

    const contradictions = [];
    if (valid) {
      for (const conflict of c.conflicts || []) {
        if (ev[conflict.role] !== conflict.not) {
          for (const clue of conflict.clues) if (!contradictions.includes(clue)) contradictions.push(clue);
        }
      }
    }

    let matches = false;
    if (valid) {
      if (c.kind === 'roles') {
        matches = ev.agent === c.truth.agent && ev.patient === c.truth.patient &&
          (!c.truth.recipient || ev.recipient === c.truth.recipient);
      } else if (c.kind === 'relation') {
        matches = ev.relation === c.truth.relation;
      } else if (c.kind === 'tense') {
        matches = ev.tense === c.truth.tense;
      } else if (c.kind === 'contrast') {
        matches = ev.defended === c.truth.defended && ev.agent === c.truth.agent && ev.patient === c.truth.patient;
      } else if (c.kind === 'letter') {
        matches = ev.defended === c.truth.defended && ev.agent === c.truth.agent && ev.patient === c.truth.patient && ev.recipient === c.truth.recipient && ev.relation === c.truth.relation;
      }
    }

    let kind = 'wrong';
    if (!valid) kind = 'invalid';
    else if (matches) kind = 'correct';
    else if (c.id === 'case-01-fish' && ev.agent === 'fish' && ev.patient === 'cat') kind = 'swapped';
    else if (c.id === 'case-02-umbrella' && ev.recipient !== 'seoyeon') kind = 'wrong-recipient';
    else if (c.id === 'case-03-picnic' && ev.relation === 'cause') kind = 'wrong-cause';
    else if (c.id === 'case-04-promise' && ev.tense === 'present') kind = 'wrong-tense';
    else if ((c.id === 'case-05-library' || c.id === 'case-06-newspaper') && (ev.accused === 'cat' || ev.agent === 'cat')) kind = 'cat-accused';
    else if (c.id === 'case-07-call' && ev.agent === 'seoyeon' && ev.patient === 'minjun') kind = 'call-loop';
    else if (c.id === 'case-08-letter' && ev.relation === 'cause') kind = 'wrong-cause';

    return {
      valid, kind, matches, contradictions, event: ev,
      sentence: sentenceOf(S),
      filled, total: c.slots.length
    };
  }

  function caseProgress(S) {
    const c = caseOf(S);
    const found = c.clues.length ? S.case.clues.length / c.clues.length : 0;
    let correct = 0;
    let filled = 0;
    for (const slot of c.slots) {
      const cardId = S.case.slots[slot.id];
      if (!cardId) continue;
      filled += 1;
      const card = CARDS[cardId];
      if (card && truthCardsOf(c, slot).includes(cardId)) correct += 1;
    }
    const total = c.slots.length || 1;
    const contradictions = S.case.lastReplay ? S.case.lastReplay.contradictions.length : 0;
    let hypothesis = correct / total;
    hypothesis = Math.max(0, hypothesis - contradictions * 0.15);
    const completion = filled / total;
    let p = 0.45 * found + 0.45 * hypothesis + 0.10 * completion;
    if (S.case.lastReplay && S.case.lastReplay.matches) p = Math.max(p, 0.95);
    if (S.case.solved) p = 1;
    return Math.max(0, Math.min(1, p));
  }

  function statusOf(S) {
    if (S.finished) return 'won';
    if (S.failed) return 'lost';
    return 'playing';
  }

  function progress(S) {
    if (S.scenario && S.scenario !== 'full-chapter') {
      const index = CASES.findIndex((entry) => entry.id === S.scenario);
      if (index < 0) return 0;
      if (S.solved.includes(S.scenario)) return 1;
      return S.caseIndex === index ? caseProgress(S) : 0;
    }
    const value = S.case && S.case.solved
      ? S.solved.length
      : S.solved.length + caseProgress(S);
    return Math.max(0, Math.min(1, value / CASES.length));
  }

  function noteTip(S) {
    const c = caseOf(S);
    const rule = (c.notebook && c.notebook[0]) || 'K1';
    return 'notebook.' + rule + '.tip';
  }

  function lessonGateIndex() {
    const index = CASES.findIndex((entry) => entry.id === 'case-05-library');
    return index > 0 ? index - 1 : CASES.length - 2;
  }
  function needsLesson(S) {
    return !S.lessonDone && S.caseIndex === lessonGateIndex();
  }

  function actions(S) {
    const idle = { id: 'note', idle: true, ui: 'notebook' };
    if (statusOf(S) !== 'playing') return [];
    const c = caseOf(S);
    if (S.phase === 'sign') {
      return [
        { id: 'sign-ga', sign: 'ga' },
        { id: 'sign-eun', sign: 'eun' },
        idle
      ];
    }
    if (S.phase === 'intro') return [{ id: 'start-case' }, idle];
    if (S.phase === 'result') {
      return [S.caseIndex >= CASES.length - 1 ? { id: 'finish' } : { id: 'to-map' }, idle];
    }
    if (S.phase === 'lesson') {
      const list = [];
      if (S.lesson && S.lesson.done) {
        list.push({ id: 'finish-lesson' });
        list.push(idle);
        return list;
      }
      const slots = S.lesson && S.lesson.slots ? S.lesson.slots : {};
      const used = new Set(Object.values(slots));
      if (S.lesson && S.lesson.selectedSlot) {
        for (const cardId of LESSON.cards) {
          if (!used.has(cardId)) list.push({ id: 'lesson-place-' + S.lesson.selectedSlot + '-' + cardId, lessonSlot: S.lesson.selectedSlot, card: cardId });
        }
        list.push({ id: 'lesson-deselect' });
      } else {
        for (const slot of LESSON.slots) {
          list.push({ id: 'lesson-select-' + slot.id, lessonSlot: slot.id });
        }
      }
      list.push(idle);
      return list;
    }
    if (S.phase === 'map') {
      if (needsLesson(S)) return [{ id: 'enter-lesson' }, idle];
      return [{ id: 'enter-case' }, idle];
    }
    if (S.phase === 'end') return [];
    if (S.phase !== 'investigate') return [idle];

    if (S.case.verdictOpen) {
      const list = c.suspects.map((s) => ({ id: 'verdict-' + s.id, suspect: s.id }));
      list.push({ id: 'close-verdict' });
      list.push(idle);
      return list;
    }

    const list = [];
    list.push({ id: 'hint' });
    for (const clue of c.clues) {
      if (!S.case.clues.includes(clue.id)) list.push({ id: 'inspect-' + clue.id, at: clue.scene, clue: clue.id });
    }
    if (!S.case.askUsed && S.askAllowed !== false) list.push({ id: 'ask-' + c.witness, at: c.witness, ask: true });

    if (S.case.selectedSlot) {
      const used = usedCards(S);
      for (const cardId of S.case.order) {
        if (!used[cardId]) list.push({ id: 'place-' + S.case.selectedSlot + '-' + cardId, slot: S.case.selectedSlot, card: cardId });
      }
      list.push({ id: 'deselect' });
    } else {
      for (const slot of c.slots) {
        if (S.case.slots[slot.id]) list.push({ id: 'remove-' + slot.id, slot: slot.id, remove: true });
        else list.push({ id: 'select-' + slot.id, slot: slot.id });
      }
    }

    const complete = c.slots.every((slot) => S.case.slots[slot.id]);
    if (complete) list.push({ id: 'replay' });
    const evaluation = complete ? evaluate(S) : null;
    if (complete && S.case.replays > 0 && evaluation && evaluation.valid && S.case.lastReplay) {
      list.push({ id: 'open-verdict' });
    }
    list.push(idle);
    return list;
  }

  function clearSentence(S) {
    S.case.slots = {};
    S.case.selectedSlot = null;
    S.case.lastReplay = null;
  }

  function lessonState(S) {
    if (!S.lesson) S.lesson = { selectedSlot: null, slots: {}, attempts: 0, done: false, lastKind: null };
    if (!S.lesson.slots) S.lesson.slots = {};
    return S.lesson;
  }
  function lessonCardFits(slot, cardId) {
    const card = CARDS[cardId];
    if (!card) return false;
    if (!slot.accept.includes(card.fn)) return false;
    if (card.allomorph && card.allomorph !== 'any' && card.allomorph !== slot.final) return false;
    return true;
  }
  function lessonSentence(slots) {
    const cat = slots && slots.cat ? CARDS[slots.cat].text : '□';
    const magpie = slots && slots.magpie ? CARDS[slots.magpie].text : '□';
    return '고양이' + cat + ' 창가에 앉았다. 까치' + magpie + ' 책장에 앉았다.';
  }
  function evaluateLesson(S) {
    const lesson = lessonState(S);
    const results = LESSON.slots.map((slot) => ({
      slot,
      card: lesson.slots[slot.id] || null,
      ok: Boolean(lesson.slots[slot.id]) && lessonCardFits(slot, lesson.slots[slot.id])
    }));
    return { ok: results.every((row) => row.ok), results, sentence: lessonSentence(lesson.slots) };
  }

  function hintOf(S) {
    const c = caseOf(S);
    const level = Math.max(0, Math.min(3, S.hintLevel || 0));
    const slot = c.slots.find((entry) => !S.case.slots[entry.id]) || c.slots[0] || null;
    const rule = (slot && slot.rule) || (c.rules && c.rules[0]) || 'K1';
    const missing = c.slots.filter((entry) => !S.case.slots[entry.id]);
    const evaluation = evaluate(S);
    let clueId = '';
    if (level >= 3) {
      const conflict = (c.conflicts || []).find((entry) => {
        const ev = evaluation.event || {};
        return ev[entry.role] !== entry.not && entry.clues && entry.clues.length;
      });
      const pool = conflict ? conflict.clues : evaluation.contradictions;
      clueId = (pool && pool[0]) || '';
    }
    return {
      level,
      max: 3,
      canAdvance: level < 3,
      rule,
      slotId: slot ? slot.id : '',
      roleKey: slot ? HINT_ROLE_KEYS[slot.role] || 'hint.role.generic' : 'hint.role.generic',
      example: HINT_EXAMPLES[rule] || '',
      clueId,
      clueKey: clueId ? ((c.clues.find((entry) => entry.id === clueId) || {}).key || '') : '',
      missing: missing.map((entry) => entry.id)
    };
  }

  function addGallery(S, caseId, result) {
    if (!result || result.matches || result.kind === 'correct') return;
    S.gallery = S.gallery || [];
    const entry = { caseId, kind: result.kind || 'wrong', sentence: String(result.sentence || '').slice(0, 160) };
    if (!entry.sentence) return;
    const sameCase = S.gallery.filter((row) => row.caseId === caseId);
    if (sameCase.length >= 3) return;
    if (sameCase.some((row) => row.kind === entry.kind && row.sentence === entry.sentence)) return;
    S.gallery.push(entry);
    if (S.gallery.length > 24) S.gallery.splice(0, S.gallery.length - 24);
  }

  function apply(S, a, t) {
    S.events = [];
    if (S.strict && S.turn >= (S.stepLimit || 380)) {
      S.phase = 'end';
      S.failed = true;
      S.events.push({ kind: 'lost', reason: 'step-limit' });
      return;
    }
    const c = caseOf(S);
    if (!a || !a.id) return;
    if (a.id === 'enter-lesson') {
      if (S.phase === 'map' && needsLesson(S)) {
        S.phase = 'lesson';
        S.lesson = { selectedSlot: null, slots: {}, attempts: 0, done: false, lastKind: null };
        S.hintLevel = 0;
        S.events.push({ kind: 'lesson-start' });
      }
      return;
    }
    if (a.id.startsWith('lesson-select-')) {
      if (S.phase !== 'lesson') return;
      const lesson = lessonState(S);
      const slotId = a.id.slice('lesson-select-'.length);
      if (!LESSON.slots.some((slot) => slot.id === slotId) || lesson.done) return;
      lesson.selectedSlot = slotId;
      S.events.push({ kind: 'lesson-select', slot: slotId });
      return;
    }
    if (a.id === 'lesson-deselect') {
      if (S.phase !== 'lesson') return;
      lessonState(S).selectedSlot = null;
      S.events.push({ kind: 'lesson-deselect' });
      return;
    }
    if (a.id.startsWith('lesson-place-')) {
      if (S.phase !== 'lesson') return;
      const lesson = lessonState(S);
      const slotId = a.lessonSlot;
      const cardId = a.card;
      if (!slotId || !cardId || lesson.done || lesson.selectedSlot !== slotId || lesson.slots[slotId]) return;
      if (!LESSON.cards.includes(cardId)) return;
      if (Object.values(lesson.slots).includes(cardId)) return;
      lesson.slots[slotId] = cardId;
      lesson.selectedSlot = null;
      S.events.push({ kind: 'lesson-place', slot: slotId, card: cardId });
      if (LESSON.slots.every((slot) => lesson.slots[slot.id])) {
        const result = evaluateLesson(S);
        if (result.ok) {
          lesson.done = true;
          lesson.lastKind = 'correct';
          S.events.push({ kind: 'lesson-correct', sentence: result.sentence });
        } else {
          lesson.attempts += 1;
          lesson.lastKind = 'wrong';
          lesson.slots = {};
          S.events.push({ kind: 'lesson-wrong', attempts: lesson.attempts, sentence: result.sentence });
        }
      }
      return;
    }
    if (a.id === 'finish-lesson') {
      if (S.phase !== 'lesson') return;
      const lesson = lessonState(S);
      if (!lesson.done) return;
      S.lessonDone = true;
      S.phase = 'map';
      if (!S.notebook.includes('K6')) S.notebook.push('K6');
      S.notebookExamples = S.notebookExamples || {};
      if (!S.notebookExamples.K6) S.notebookExamples.K6 = LESSON.example;
      S.events.push({ kind: 'lesson-finish' });
      return;
    }
    if (a.id === 'hint') {
      if (S.phase !== 'investigate') return;
      S.hintLevel = Math.min(3, (S.hintLevel || 0) + 1);
      S.events.push({ kind: 'hint', level: S.hintLevel });
      return;
    }
    if (a.id === 'note') {
      S.noteViews += 1;
      if (S.harness && S.noteViews >= 200) {
        S.phase = 'end';
        S.failed = true;
        S.events.push({ kind: 'lost', reason: 'idle' });
        return;
      }
      S.events.push({ kind: 'note', tip: noteTip(S) });
      return;
    }
    if (a.id === 'sign-ga' || a.id === 'sign-eun') {
      S.signChoice = a.id === 'sign-ga' ? 'ga' : 'eun';
      S.phase = 'intro';
      S.events.push({ kind: 'sign', choice: S.signChoice });
      return;
    }
    if (a.id === 'start-case') {
      S.phase = 'investigate';
      S.events.push({ kind: 'start', caseId: c.id });
      return;
    }
    if (a.id.startsWith('inspect-')) {
      const clueId = a.id.slice('inspect-'.length);
      if (!S.case.clues.includes(clueId)) S.case.clues.push(clueId);
      grantReward(S, 'clue:' + c.id + ':' + clueId, 0.1);
      S.events.push({ kind: 'inspect', clue: clueId, count: S.case.clues.length });
      return;
    }
    if (a.id.startsWith('ask-')) {
      S.case.askUsed = true;
      S.events.push({ kind: 'ask', key: c.barkKey, witness: c.witness });
      return;
    }
    if (a.id.startsWith('select-')) {
      S.case.selectedSlot = a.id.slice('select-'.length);
      S.events.push({ kind: 'select', slot: S.case.selectedSlot });
      return;
    }
    if (a.id === 'deselect') {
      S.case.selectedSlot = null;
      S.events.push({ kind: 'deselect' });
      return;
    }
    if (a.id.startsWith('place-')) {
      const slot = a.slot;
      const card = a.card;
      if (slot && card && S.case.selectedSlot === slot && !S.case.slots[slot]) {
        S.case.slots[slot] = card;
        S.case.selectedSlot = null;
        S.case.lastReplay = null;
        S.events.push({ kind: 'place', slot, card });
      }
      return;
    }
    if (a.id.startsWith('remove-')) {
      const slot = a.id.slice('remove-'.length);
      delete S.case.slots[slot];
      S.case.selectedSlot = null;
      S.case.lastReplay = null;
      S.events.push({ kind: 'remove', slot });
      return;
    }
    if (a.id === 'replay') {
      const result = evaluate(S);
      S.case.replays += 1;
      S.case.lastReplay = result;
      addGallery(S, c.id, result);
      if (result.matches) grantReward(S, 'replay:' + c.id + ':correct', 0.3);
      if (result.contradictions && result.contradictions.length) grantReward(S, 'replay:' + c.id + ':contradiction:' + result.contradictions.slice().sort().join(','), -0.2);
      S.events.push({ kind: 'replay', result });
      return;
    }
    if (a.id === 'open-verdict') {
      if (S.case.lastReplay) {
        S.case.verdictOpen = true;
        S.events.push({ kind: 'verdict-open' });
      }
      return;
    }
    if (a.id === 'close-verdict') {
      S.case.verdictOpen = false;
      S.events.push({ kind: 'verdict-close' });
      return;
    }
    if (a.id.startsWith('verdict-')) {
      const target = a.id.slice('verdict-'.length);
      S.case.verdictOpen = false;
      if (target === c.truth.verdict) {
        S.case.solved = true;
        S.phase = 'result';
        if (!S.solved.includes(c.id)) S.solved.push(c.id);
        S.notebookExamples = S.notebookExamples || {};
        for (const rule of c.notebook || []) {
          if (!S.notebook.includes(rule)) S.notebook.push(rule);
          if (!S.notebookExamples[rule]) S.notebookExamples[rule] = sentenceOf(S);
        }
        S.case.lastResult = { headline: c.headlineKey, result: c.resultKey, target };
        grantReward(S, 'solve:' + c.id, 0.6);
        S.events.push({ kind: 'solve', caseId: c.id, headline: c.headlineKey, result: c.resultKey, color: c.scene });
        if (S.strict && S.scenario && S.scenario !== 'full-chapter' && c.id === S.scenario) {
          S.finished = true;
          S.strict = false;
        }
      } else {
        S.case.wrongVerdicts += 1;
        S.case.attempts -= 1;
        grantReward(S, null, -0.4);
        clearSentence(S);
        S.events.push({
          kind: 'wrong-verdict', target, attempts: S.case.attempts,
          wrongHeadline: c.wrongHeadlineKey
        });
        if (S.case.attempts <= 0) {
          if (S.strict) {
            S.phase = 'end';
            S.failed = true;
            S.events.push({ kind: 'lost', reason: 'attempts' });
          } else if (S.harness) {
            S.retractions += 1;
            if (S.retractions >= 2) {
              S.phase = 'end';
              S.failed = true;
              S.events.push({ kind: 'lost', reason: 'retractions' });
            } else {
              S.case.attempts = S.maxAttempts || 3;
              S.events.push({ kind: 'case-reset', attempts: S.case.attempts });
            }
          } else {
            // The player-facing chapter never ends: three failed verdicts reset the case.
            S.case.attempts = S.maxAttempts || 3;
            S.events.push({ kind: 'case-reset', attempts: S.case.attempts });
          }
        }
      }
      return;
    }
    if (a.id === 'to-map') {
      S.phase = 'map';
      S.mapChapter = c.chapter || 1;
      const nextCase = CASES[S.caseIndex + 1];
      if (nextCase && nextCase.chapter > (c.chapter || 1) && S.solved.includes(c.id)) S.mapChapter = nextCase.chapter;
      S.events.push({ kind: 'map', chapter: S.mapChapter });
      return;
    }
    if (a.id === 'enter-case') {
      if (S.caseIndex < CASES.length - 1 && !needsLesson(S)) {
        loadCase(S, S.caseIndex + 1, 'intro', t);
        S.events.push({ kind: 'new-case', caseId: caseOf(S).id });
      }
      return;
    }
    if (a.id === 'finish') {
      S.phase = 'end';
      S.finished = true;
      S.events.push({ kind: 'finish' });
      return;
    }
  }

  function tags(S, a) {
    if (!a || a.idle || !a.id) return [];
    const c = caseOf(S);
    const out = [];
    if (a.id.startsWith('place-') && a.slot && a.card) {
      const slot = slotOf(c, a.slot);
      const card = cardOf(a.card);
      if (slot && card) {
        const truth = truthCardsOf(c, slot);
        const ok = slot.accept.includes(card.fn) && truth.includes(a.card);
        if (ok) out.push((card.rule || slot.rule) + ':follow');
        else out.push(slot.rule + ':violate');
      }
    } else if (a.id.startsWith('verdict-')) {
      const target = a.id.slice('verdict-'.length);
      const ok = target === c.truth.verdict;
      for (const rule of c.rules) out.push(rule + (ok ? ':follow' : ':violate'));
    }
    return out;
  }

  function publicClue(c, id, found) {
    const clue = (c.clues || []).find((x) => x.id === id);
    if (!clue) return null;
    return {
      id: clue.id,
      key: clue.key,
      found,
      evidence: found
        ? Object.entries(clue.evidence || {}).map(([key, value]) => key + ':' + value).join(';')
        : ''
    };
  }

  function localTools(seed) {
    let state = (seed >>> 0) || 1;
    const rand = () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      rand,
      int: (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1)),
      pick: (list) => list[Math.floor(rand() * list.length)],
      chance: (p) => rand() < p,
      log() {}
    };
  }

  let rewardTracker = { seed: null, turn: -1, value: 0 };
  function resetRewardTracker() {
    rewardTracker = { seed: null, turn: -1, value: 0 };
  }
  function grantReward(S, key, amount) {
    S.rewards = S.rewards || [];
    if (key) {
      if (S.rewards.includes(key)) return;
      S.rewards.push(key);
    }
    S.reward = (S.reward || 0) + amount;
  }

  const env = {
    legal(S) {
      const list = actions(S);
      // The D1/D2 training tiers are guided variants: distractor cards and optional
      // actions are removed so a legal-random policy can reach a verdict.
      if (!S.strict || !S.scenario || S.maxAttempts === 1) return list;
      const c = caseOf(S);
      return list.filter((a) => {
        if (!a || !a.id) return false;
        if (a.id.startsWith('ask-') || a.id.startsWith('remove-')) return false;
        if (a.id.startsWith('place-') && a.slot && a.card) {
          const slot = slotOf(c, a.slot);
          return Boolean(slot && truthCardsOf(c, slot).includes(a.card));
        }
        return true;
      });
    },
    observe(S) {
      const c = caseOf(S);
      const used = usedCards(S);
      return {
        caseId: c.id,
        caseIndex: S.caseIndex,
        phase: S.phase,
        probe: true,
        caseKind: c.kind,
        rules: c.rules,
        clues: (c.clueOrder || c.clues.map((x) => x.id)).map((id) => publicClue(c, id, S.case.clues.includes(id))),
        slots: c.slots.map((slot) => ({
          id: slot.id,
          role: slot.role,
          noun: slot.noun,
          rule: slot.rule,
          final: slotFinal(c, slot) || '',
          card: S.case.slots[slot.id] || ''
        })),
        cards: c.cards.map((id) => ({ id, fn: CARDS[id].fn, allomorph: CARDS[id].allomorph || null, used: Boolean(used[id]) })),
        sentence: sentenceOf(S),
        selectedSlot: S.case.selectedSlot || '',
        verdictOpen: S.case.verdictOpen,
        attempts: S.case.attempts,
        replays: S.case.replays,
        ...(S.case.lastReplay ? { lastReplay: {
          valid: S.case.lastReplay.valid,
          kind: S.case.lastReplay.kind,
          matches: S.case.lastReplay.matches,
          contradictions: S.case.lastReplay.contradictions
        } } : {}),
        witness: c.witness,
        askAvailable: !S.case.askUsed && S.askAllowed !== false,
        suspects: c.suspects.map((s) => ({ id: s.id, key: s.key })),
        solved: S.solved.slice(),
        retractions: S.retractions,
        chapter: c.chapter || 1,
        scenario: S.scenario || 'full-chapter',
        taskStart: Number.isInteger(S.taskStart) ? S.taskStart : 0,
        taskEnd: Number.isInteger(S.taskEnd) ? S.taskEnd : CASES.length - 1,
        lessonDone: Boolean(S.lessonDone),
        hintLevel: S.hintLevel || 0,
        reward: S.reward || 0,
        gallery: (S.gallery || []).slice(),
        ...(S.phase === 'lesson' ? { lesson: {
          selectedSlot: S.lesson.selectedSlot || '',
          attempts: S.lesson.attempts || 0,
          done: Boolean(S.lesson.done),
          slots: LESSON.slots.map((slot) => ({ id: slot.id, labelKey: slot.labelKey, final: slot.final, card: (S.lesson.slots || {})[slot.id] || '' })),
          cards: LESSON.cards.map((id) => ({ id, fn: CARDS[id].fn, allomorph: CARDS[id].allomorph || null, used: Object.values(S.lesson.slots || {}).includes(id) })),
          sentence: lessonSentence(S.lesson.slots || {})
        } } : {}),
        progress: progress(S)
      };
    },
    task({ difficulty, scenario }) {
      const d = Math.max(1, Math.min(3, Number(difficulty) || 1));
      const requested = scenario || 'full-chapter';
      const ids = CASES.map((entry) => entry.id);
      const index = ids.indexOf(requested);
      const full = requested === 'full-chapter' || index < 0;
      return {
        difficulty: d,
        scenario: full ? 'full-chapter' : requested,
        startCase: full ? 0 : index,
        endCase: full ? CASES.length - 1 : index,
        attempts: [3, 2, 1][d - 1],
        ask: d <= 2,
        maxSteps: full ? 400 : 160
      };
    },
    setup(S, { spec }) {
      S.strict = true;
      S.harness = true;
      S.stepLimit = spec.maxSteps || (spec.scenario === 'full-chapter' ? 400 : 160);
      S.maxAttempts = spec.attempts;
      S.askAllowed = spec.ask;
      S.scenario = spec.scenario || 'full-chapter';
      S.taskStart = Number.isInteger(spec.startCase) ? spec.startCase : 0;
      S.taskEnd = Number.isInteger(spec.endCase) ? spec.endCase : CASES.length - 1;
      resetRewardTracker();
      const lastIndex = CASES.findIndex((entry) => entry.id === 'case-05-library');
      if (S.scenario !== 'full-chapter') {
        S.lessonDone = S.taskStart >= lastIndex;
        loadCase(S, S.taskStart, 'intro', localTools(S.seed || 1));
        S.case.attempts = spec.attempts;
        S.case.askUsed = spec.ask === false;
      } else {
        S.case.attempts = spec.attempts;
        if (!spec.ask) S.case.askUsed = true;
      }
      S.events = [];
    },
    verify(S) {
      const st = statusOf(S);
      const scenario = S.scenario || 'full-chapter';
      if (scenario !== 'full-chapter') {
        const success = S.solved.includes(scenario);
        return {
          success,
          outcome: success ? 'won' : st,
          score: success ? 1 : 0,
          attemptsLeft: S.case.attempts,
          scenario
        };
      }
      return { success: st === 'won', outcome: st, score: S.solved.length, attemptsLeft: S.case.attempts, scenario };
    },
    reward(S) {
      // Keep the per-step reward outside the serialized state so the browser
      // and headless snapshots stay identical. The runtime asks once per step.
      if (rewardTracker.seed !== S.seed || S.turn < rewardTracker.turn) {
        rewardTracker = { seed: S.seed, turn: -1, value: 0 };
      }
      if (S.turn === rewardTracker.turn) return 0;
      const delta = (S.reward || 0) - rewardTracker.value;
      rewardTracker = { seed: S.seed, turn: S.turn, value: S.reward || 0 };
      return delta;
    },
    counterfactual(S) {
      return [
        { ...S, _rng: (S._rng ^ 1) >>> 0 },
        { ...S, seed: (S.seed ^ 1) >>> 0, _rng: (S._rng ^ 2) >>> 0 }
      ];
    }
  };

  window.GAME_RULES = {
    init(seed, t) {
      const S = {
        caseIndex: 0,
        mapChapter: 1,
        phase: 'sign',
        solved: [],
        notebook: [],
        notebookExamples: {},
        gallery: [],
        hintLevel: 0,
        lessonDone: false,
        lesson: null,
        reward: 0,
        rewards: [],
        retractions: 0,
        strict: false,
        // Harness losses default on in the headless rules. The browser turns
        // them off for a normal player and keeps them on for an automated page.
        harness: true,
        stepLimit: 380,
        maxAttempts: 3,
        askAllowed: true,
        signChoice: null,
        noteViews: 0,
        events: [],
        finished: false,
        failed: false
      };
      loadCase(S, 0, 'sign', t);
      return S;
    },
    actions,
    apply,
    status: statusOf,
    progress,
    tags,
    hint(S) { return hintOf(S); },
    phase(S) {
      if (S.phase === 'lesson') return LESSON.id;
      return caseOf(S).id;
    },
    env,
    lesson: LESSON,
    cases: CASES,
    cards: CARDS
  };
})();
