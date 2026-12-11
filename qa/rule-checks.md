# Rule checks

Run from the project root:

```sh
node qa/rule-checks.mjs
```

The script loads `game/rules.js` in a deterministic VM, plays all eight cases through the same `actions`/`apply` path as the browser, and checks the deciding rule, the tempting mistake, the notebook unlock, the K6 lesson gate and the chapter ending. It also compares every `design/cases/*.json` file with the generated runtime block.

## What each check means

| Rule | Normal | Tempting mistake | Expected result |
|---|---|---|---|
| K1 이/가 | 고양이**가** 물고기를 먹었다 | 고양이**를** … (subject/object swap) | `correct` vs `swapped` + paw/ledger/bones contradictions |
| K2 을/를 | 물고기**를** | subject particle on the fish | `swapped` and a clue contradiction |
| K3 에게 | 민준이**가** 서연이**에게** 우산**을** | 민준이**에게** 서연이**가** … | `correct` vs `wrong-recipient` + name-tag/wet-mark/memo contradictions |
| K4 -았/었- | 어제 만**났다** | 오늘 만**난다** | `correct` vs `wrong-tense` + loan/photo contradictions |
| K5 -지만 | 비가 왔**지만** 소풍을 갔다 | 비가 와**서** 소풍을 갔다 | `correct` vs `wrong-cause` + diary/photo contradictions |
| K6 은/는 | 고양이**는** … 까치**가** … | 고양이**가** … | `correct` vs `cat-accused` + paw/footprint/feather contradictions |
| 2장 K6 | 신문 기사를 고친다 | 고양이를 의심한다 | `cat-accused`, then correction |
| 2장 K1/K2 | 민준이**가** 서연이**를** 불렀다 | 서연이**가** 민준이**를** … | `call-loop` + footsteps/note contradictions |
| 2장 종합 | 까치**가** 고양이**에게** 편지**를** … 비가 왔**지만** | 비가 와**서** … | `correct` vs `wrong-cause` + envelope/ink/notebook contradictions |

The script also checks the Korean allomorph rule: `고양이이` is rejected as invalid, while `고양이가` follows K1; `이` after the vowel-final cat is tagged `K1:violate`. A wrong word is not silently accepted just because it uses the same particle function.

It also checks that K6 is first met in the `teach-k6` lesson, that the library stays locked until the lesson is finished, and that the map switches to chapter 2 after case 5.

## Actual output (2026-12-11)

```text
PASS  K1/K2 normal           case 1 replay correct
PASS  K2 follow tag          object card -> K2:follow
PASS  K1 allomorph tag       place-subject-i -> K1:violate
PASS  allomorph invalid      wrong allomorph replay invalid
PASS  K1/K2 swapped          swapped replay swapped, contradictions paw,ledger,bones
PASS  case 1 solved          progress 0.13
PASS  K3 normal              case 2 replay correct
PASS  K3 wrong recipient     case 2 replay wrong-recipient, contradictions nameTag,wetMark,memo
PASS  case 2 solved          notebook K1,K2,K3
PASS  K5 normal              case 3 contrast replay
PASS  K5 cause               case 3 replay wrong-cause
PASS  case 3 solved          K5 unlocked
PASS  K4 normal              case 4 past replay
PASS  K4 present             case 4 replay wrong-tense
PASS  case 4 solved          K4 unlocked
PASS  K6 teach gate          library locked until lesson
PASS  K6 teach solved        night library unlocks
PASS  K6 notebook            K6 page opens after lesson
PASS  K6 normal              case 5 contrast replay
PASS  K6 cat accused         case 5 replay cat-accused
PASS  case 5 solved          K6 unlocked
PASS  chapter 2 map          map switches to chapter 2
PASS  K6 newspaper normal    case 6 contrast replay
PASS  K6 newspaper wrong     case 6 replay cat-accused
PASS  case 6 solved          newspaper corrected
PASS  K1/K2 call normal      case 7 roles replay
PASS  K1/K2 call loop        case 7 replay call-loop
PASS  case 7 solved          ambiguity resolved
PASS  letter normal          case 8 five-slot replay
PASS  letter wrong cause     case 8 replay wrong-cause
PASS  case 8 solved          letter delivered
PASS  chapter progress       progress 1.00
PASS  chapter won            status won

33/33 checks passed.
```

## Limits

This checks the rule implementation and the shared simulation. It does not replace the teacher's review of the eight cases, the child's blind playtest, or the independent art/requirements reviews. Those are listed in `qa/README.md` and must be recorded after a real person does them.
