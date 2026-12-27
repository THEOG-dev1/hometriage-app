# Where the questions come from

HomeTriage's questions are based on published US health guidance, checked on December 27, 2026. **No doctor or nurse has reviewed them.** The last column says where the guidance leaves something open and what the app does.

"What a yes does" is for a yes to that question alone. Answers add up, so several can lead to more urgent advice.

This file is made by `node scripts/medical-sources.mjs`. Change the rules in `index.html`, not here.

## Cough, cold or sore throat

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Do you have a fever of 103°F (39.4°C) or higher, or a fever lasting more than 3 days? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003090.htm), [cdc.gov](https://www.cdc.gov/common-cold/treatment/index.html) | MedlinePlus says 48 to 72 hours and CDC says 4 days, so the app uses 3 days. |
| Are you short of breath even at rest, or is your breathing fast? | 911 screen | [cdc.gov](https://www.cdc.gov/common-cold/treatment/index.html), [cdc.gov](https://www.cdc.gov/flu/signs-symptoms/index.html) |  |
| Has it lasted more than 10 days without getting better, or did it improve and then come back worse? | See a doctor soon | [cdc.gov](https://www.cdc.gov/common-cold/treatment/index.html) |  |
| Do you have a condition like asthma, COPD, or a weakened immune system? | See a doctor soon | [cdc.gov](https://www.cdc.gov/common-cold/treatment/index.html) |  |

## Stomach upset, nausea or diarrhea

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Is the pain sudden and sharp, or is your belly hard and tender to the touch? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003120.htm) |  |
| Is there blood in your vomit, or belly pain along with blood in your stool or black, tarry stools? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003117.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/003120.htm) |  |
| Do you see any blood in your stool, or black, tarry stools, without pain? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003130.htm) |  |
| Is the pain mainly low on your RIGHT side, and getting worse? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/000256.htm) | MedlinePlus says to contact a provider and gives no time frame. The app says today, because this can be appendicitis. |
| Have you been unable to keep ANY fluids down for 12 hours, or been vomiting for more than 24 hours? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003117.htm) |  |
| Signs of dehydration: very dark pee, dizziness, or not peeing for 8 hours or more? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003117.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/000982.htm) |  |

## Headache

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Did it come on SUDDENLY and feel like the worst headache of your life? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003024.htm) |  |
| Any fever with a stiff neck, confusion, or a new rash? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003024.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/003090.htm) |  |
| Any vision changes, weakness, numbness, or trouble speaking? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003024.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/001927.htm) |  |
| Did it start after a hit to the head, or has it kept getting worse for 24 hours? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003024.htm) |  |
| Is this a familiar headache pattern you've had before? | No change |  |  |

## A rash, skin change or wound

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Are your lips, face, tongue or throat swelling, or is it hard to breathe? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003220.htm) |  |
| Is the rash spreading fast, purple like a bruise, or did it come with a fever? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003220.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/003090.htm) | MedlinePlus says 911 for a child with a purple rash. For adults it gives no time frame, so the app says today. |
| Is a mole or spot changing in size, color, or shape, or bleeding? | See a doctor soon | [medlineplus.gov](https://medlineplus.gov/ency/article/000850.htm) | MedlinePlus says to contact a provider and gives no time frame. The app says within a day or two. |
| Is a wound hot, increasingly red, swollen, or oozing pus? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/000043.htm) |  |

## Urinary or burning symptoms

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Any fever, chills, vomiting, or pain in your back or side (flank)? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/000521.htm) |  |
| Is there blood in your urine, or are you unable to pee? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003138.htm) | MedlinePlus says right away for blood clots or being unable to pee, and gives no time frame for blood alone. The app says today for all of them. |

## Muscle, joint or back pain

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Did this follow a major injury, fall, or car accident? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/007425.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/000041.htm) |  |
| Any numbness, tingling, or weakness in your legs, or loss of bladder/bowel control? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/007425.htm) |  |
| Is a joint hot, red, and swollen along with a fever? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003261.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/000041.htm) | MedlinePlus says to contact a provider and gives no time frame. The app says today, because this can be a joint infection. |
| Is the pain mild and slowly improving with rest? | No change |  |  |

## Eye pain or vision changes

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Sudden vision loss, double vision, or a curtain/shadow over your sight? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003029.htm) | MedlinePlus says to get emergency care. It doesn't say to call 911. |
| Did a chemical get in your eye, or is something stuck in it or did something cut it? For a chemical, start rinsing with cool water now. | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/000054.htm) | MedlinePlus says to get emergency care. It doesn't say to call 911. |
| Is the eye painful and red, very painful, or sensitive to light? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/000054.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/003032.htm), [cdc.gov](https://www.cdc.gov/conjunctivitis/treatment/index.html) |  |
| Mild redness or itching with some discharge, like pink eye? | No change | [cdc.gov](https://www.cdc.gov/conjunctivitis/treatment/index.html) |  |

## Ear pain or hearing change

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Severe pain with a high fever, swelling or redness around the ear, dizziness, or weak face muscles? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003046.htm) |  |
| Sudden hearing loss, or fluid/pus draining from the ear? | Care today | [nidcd.nih.gov](https://www.nidcd.nih.gov/health/sudden-deafness) | The source covers sudden hearing loss. None of the pages checked covers a draining ear, so the app says today for both. |
| Just a mild ache, often after a recent cold? | No change |  |  |

## Tooth or mouth pain

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Is it hard to breathe, or are your tongue or throat swelling? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/001927.htm) |  |
| Any facial swelling, fever, or trouble swallowing? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/001060.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/003067.htm) | MedlinePlus calls jaw swelling very serious and gives no time frame. The app says today. |
| Severe constant throbbing, or a broken or knocked-out tooth? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/000058.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/001060.htm) |  |
| Just mild sensitivity to hot or cold? | No change |  |  |

## Allergy symptoms

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Any swelling of your face, tongue, or throat, wheezing, fainting, or trouble breathing? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/000845.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/000844.htm) |  |
| Widespread hives that are spreading quickly? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/000845.htm) | MedlinePlus says to contact a provider and gives no time frame. The app says today. |
| Mainly sneezing, itchy eyes, and a runny nose? | No change |  |  |

## Stress, anxiety or low mood

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Any thoughts of harming yourself or others? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003211.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/001927.htm) |  |
| Is this making it hard to work, sleep, or function for more than two weeks? | See a doctor soon | [nimh.nih.gov](https://www.nimh.nih.gov/health/publications/my-mental-health-do-i-need-help) | NIMH says to seek professional help and gives no time frame. The app says within a day or two. |
| Are you having panic attacks or near-constant worry? | See a doctor soon | [medlineplus.gov](https://medlineplus.gov/ency/article/003211.htm) |  |

## A recent injury

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| A hard hit to the head, or passing out, confusion, a seizure, or vomiting more than once since the injury? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/000028.htm) |  |
| Is a bone showing through the skin, or could the neck, back, hip or upper leg be broken? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/000001.htm) |  |
| Is it bleeding heavily, or still bleeding after 10 minutes of firm pressure? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/000043.htm) |  |
| Is it a burn that is as big as your palm, deep, or from a chemical or electricity? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/000030.htm) |  |
| Does it look out of shape, or are you unable to put weight on it or use it? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/000041.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/000001.htm) |  |
| Is there a deep or gaping cut, something stuck in it, or a blistered burn on the face, hands, feet or groin? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/000043.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/000030.htm) |  |
| Just a minor scrape or bruise? | No change |  |  |

## Dizziness or feeling faint

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Along with chest pain, shortness of breath, an irregular heartbeat, weakness, or trouble speaking or seeing? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003093.htm) |  |
| Did it follow a head injury, or come with a seizure, a very stiff neck, or a fever over 101°F (38.3°C)? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003093.htm) |  |
| Did you pass out and get hurt, or pass out and are over 50, pregnant, or have diabetes? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003092.htm) |  |
| Did you actually pass out, or nearly pass out? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003092.htm) |  |
| Are you vomiting and unable to keep fluids down? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003093.htm) |  |

## Feeling generally unwell

| Question | What a yes does | Source | Not settled by the source |
| --- | --- | --- | --- |
| Is your fever 103°F (39.4°C) or higher, or lasting more than 3 days? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003090.htm) | MedlinePlus says 48 to 72 hours, so the app uses 3 days. |
| Any trouble breathing, chest pain, confusion, a seizure, or a very stiff neck? | 911 screen | [medlineplus.gov](https://medlineplus.gov/ency/article/003090.htm), [medlineplus.gov](https://medlineplus.gov/ency/article/001927.htm) |  |
| Are you peeing very little or not at all? | Care today | [medlineplus.gov](https://medlineplus.gov/ency/article/003088.htm), [cdc.gov](https://www.cdc.gov/flu/signs-symptoms/index.html) |  |
| Have symptoms lasted more than two weeks? | See a doctor soon | [medlineplus.gov](https://medlineplus.gov/ency/article/003088.htm) | MedlinePlus says to make an appointment and gives no number of weeks. Two weeks is the app's own choice. |
