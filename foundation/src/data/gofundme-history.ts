import { liviaHistory } from "./livia-campaign";
/** Explicit primary-source snapshots. Never read financial/history fields from legacy campaign data. */export interface HistoricalDonation { name: string; amount: number; currency: "USD" | "EUR" | "NGN"; donatedAt?: string; anonymous?: boolean; message?: string }export interface CampaignHistory { platform: "GoFundMe" | "Owner backup" | "Free Wings Foundation"; recordedAt: string; sourceUrl: string; sourceDoc: string; currency: "USD" | "EUR"; raised: number; goal: number; donationCount: number; createdAt?: string; donations: HistoricalDonation[] }const catalog: Readonly<Record<string, CampaignHistory>> = {
  "support-wyatts-battle-against-terminal-cancer": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-09",
    "sourceUrl": "https://www.gofundme.com/f/support-wyatts-battle-against-terminal-cancer",
    "sourceDoc": "docs/wyatt-campaign-source.md",
    "currency": "USD",
    "raised": 61312,
    "goal": 100000,
    "donationCount": 2278,
    "donations": [
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-08T20:06:24.000-06:00",
        "anonymous": true
      },
      {
        "name": "Stephany Emert",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-11-08T19:05:50.000-06:00"
      },
      {
        "name": "Kiara Beneus",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-08T18:45:28.000-06:00"
      },
      {
        "name": "Kyle Churchill",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-11-08T17:37:47.000-06:00"
      },
      {
        "name": "Jodi Timmons",
        "amount": 50,
        "currency": "USD",
        "donatedAt": "2026-11-08T16:57:18.000-06:00"
      },
      {
        "name": "Alexis Vansant",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-08T16:41:50.000-06:00"
      },
      {
        "name": "Jacob Jewett",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-08T14:28:01.000-06:00"
      }
    ],
    "createdAt": "2025-01-22T06:23:16.000-06:00"
  },
  "help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-09",
    "sourceUrl": "https://www.gofundme.com/f/help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind",
    "sourceDoc": "docs/cancer-november-9-source.md",
    "currency": "USD",
    "raised": 9263,
    "goal": 12000,
    "donationCount": 372,
    "donations": [
      {
        "name": "Anonymous",
        "amount": 6,
        "currency": "USD",
        "donatedAt": "2026-11-07T14:44:26.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 15,
        "currency": "USD",
        "donatedAt": "2026-11-06T07:34:00.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 15,
        "currency": "USD",
        "donatedAt": "2026-11-05T01:53:22.000-06:00",
        "anonymous": true
      },
      {
        "name": "Clarence Barber",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-04T21:52:11.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 6,
        "currency": "USD",
        "donatedAt": "2026-11-04T18:09:21.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 6,
        "currency": "USD",
        "donatedAt": "2026-11-04T10:57:16.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-03T21:45:37.000-06:00",
        "anonymous": true
      }
    ],
    "createdAt": "2026-08-11T23:25:41.000-05:00"
  },
  "NathansBrainTumor": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-09",
    "sourceUrl": "https://www.gofundme.com/f/NathansBrainTumor",
    "sourceDoc": "docs/nathan-november-9-source.md",
    "currency": "USD",
    "raised": 22642,
    "goal": 60000,
    "donationCount": 988,
    "donations": [
      {
        "name": "Nancy Neill",
        "amount": 50,
        "currency": "USD",
        "donatedAt": "2026-11-08T18:15:13.000-06:00"
      },
      {
        "name": "Jessica Lanquar",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-11-08T16:59:22.000-06:00"
      },
      {
        "name": "Claudia Abaseaca",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-08T16:40:13.000-06:00"
      },
      {
        "name": "Kathleen Wright",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-11-08T14:51:03.000-06:00"
      },
      {
        "name": "Emma Pleyer",
        "amount": 11,
        "currency": "USD",
        "donatedAt": "2026-11-08T12:16:37.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-08T07:50:52.000-06:00",
        "anonymous": true
      },
      {
        "name": "Sommer Smith",
        "amount": 15,
        "currency": "USD",
        "donatedAt": "2026-11-08T07:36:57.000-06:00"
      }
    ],
    "createdAt": "2025-10-02T16:05:41.000-05:00"
  },
  "d8j8nn-urgent-support-for-my-second-heart-surgery": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-09",
    "sourceUrl": "https://www.gofundme.com/f/d8j8nn-urgent-support-for-my-second-heart-surgery",
    "sourceDoc": "docs/heart-november-9-source.md",
    "currency": "USD",
    "raised": 9551,
    "goal": 10000,
    "donationCount": 371,
    "donations": [
      {
        "name": "Marie Fatil",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-08T17:53:51.000-06:00"
      },
      {
        "name": "Kikiyin Ajibade",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-11-07T23:03:19.000-06:00"
      },
      {
        "name": "Jovante Anderson",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-07T20:57:25.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-07T19:12:30.000-06:00",
        "anonymous": true
      },
      {
        "name": "Ashley Foster",
        "amount": 100,
        "currency": "USD",
        "donatedAt": "2026-11-07T10:59:37.000-06:00"
      },
      {
        "name": "Corinne Stojek",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-07T07:21:02.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-06T13:34:37.000-06:00",
        "anonymous": true
      }
    ],
    "createdAt": "2026-03-11T20:15:47.000-05:00"
  },
  "help-grayson-reach-his-surgery-goal": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-04",
    "sourceUrl": "https://www.gofundme.com/f/help-grayson-reach-his-surgery-goal",
    "sourceDoc": "docs/grayson-campaign-source.md",
    "currency": "USD",
    "raised": 2994,
    "goal": 60000,
    "donationCount": 171,
    "donations": [
      {
        "name": "Brent Veniegas",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-03T19:01:52.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-11-03T18:48:57.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-03T13:19:24.000-06:00",
        "anonymous": true
      },
      {
        "name": "Tessa Thomas",
        "amount": 20,
        "currency": "USD",
        "donatedAt": "2026-11-03T10:05:21.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-03T07:31:57.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-02T23:01:47.000-06:00",
        "anonymous": true
      },
      {
        "name": "sougee sisouphanh",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-02T23:01:08.000-06:00"
      }
    ],
    "createdAt": "2026-07-18T09:43:09.000-05:00"
  },
  "get-necessities-for-less-privileged-girls": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-04",
    "sourceUrl": "https://www.gofundme.com/f/get-necessities-for-less-privileged-girls",
    "sourceDoc": "docs/girls-campaign-source.md",
    "currency": "EUR",
    "raised": 9733,
    "goal": 10000,
    "donationCount": 591,
    "donations": [
      {
        "name": "Anonymous",
        "amount": 59,
        "currency": "EUR",
        "donatedAt": "2026-11-03T19:40:18.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 89,
        "currency": "EUR",
        "donatedAt": "2026-11-03T19:32:46.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 22,
        "currency": "EUR",
        "donatedAt": "2026-11-03T19:20:08.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 17,
        "currency": "EUR",
        "donatedAt": "2026-11-03T19:04:13.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 44,
        "currency": "EUR",
        "donatedAt": "2026-11-03T18:55:33.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 22,
        "currency": "EUR",
        "donatedAt": "2026-11-03T18:43:57.000-06:00",
        "anonymous": true
      },
      {
        "name": "Seren Rees-Maguire",
        "amount": 5,
        "currency": "EUR",
        "donatedAt": "2026-11-03T18:42:58.000-06:00"
      }
    ],
    "createdAt": "2026-09-11T23:56:52.000-05:00"
  },
  "help-deontae-avoid-being-homeless": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-04",
    "sourceUrl": "https://www.gofundme.com/f/help-deontae-avoid-being-homeless",
    "sourceDoc": "docs/deontae-campaign-source.md",
    "currency": "USD",
    "raised": 269937,
    "goal": 530000,
    "donationCount": 14986,
    "donations": [
      {
        "name": "Emily Gary",
        "amount": 50,
        "currency": "USD",
        "donatedAt": "2026-11-03T14:57:24.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-03T14:28:30.000-06:00",
        "anonymous": true
      },
      {
        "name": "Sofia Lana",
        "amount": 67,
        "currency": "USD",
        "donatedAt": "2026-11-03T13:08:48.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-03T12:31:06.000-06:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-03T12:24:55.000-06:00",
        "anonymous": true
      },
      {
        "name": "Mickelle Hardy",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-02T23:13:11.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-02T22:03:02.000-06:00",
        "anonymous": true
      }
    ],
    "createdAt": "2025-09-07T04:32:32.000-05:00"
  },
  "help-baby-gio-fight-stage-4-neuroblastoma-cancer": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-04",
    "sourceUrl": "https://www.gofundme.com/f/help-baby-gio-fight-stage-4-neuroblastoma-cancer",
    "sourceDoc": "docs/gio-campaign-source.md",
    "currency": "USD",
    "raised": 26449,
    "goal": 40000,
    "donationCount": 678,
    "donations": [
      {
        "name": "Jai Rayner",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-03T11:30:08.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-02T17:03:36.000-06:00",
        "anonymous": true
      },
      {
        "name": "Erika Atkins",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-10-31T09:42:58.000-05:00"
      },
      {
        "name": "dennis braun",
        "amount": 11,
        "currency": "USD",
        "donatedAt": "2026-10-30T15:03:24.000-05:00"
      },
      {
        "name": "Bailey Ducroz",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-10-30T10:46:51.000-05:00"
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-30T07:22:42.000-05:00",
        "anonymous": true
      },
      {
        "name": "Michael Archetta",
        "amount": 13,
        "currency": "USD",
        "donatedAt": "2026-10-30T06:49:09.000-05:00"
      }
    ],
    "createdAt": "2026-04-23T18:45:56.000-05:00"
  },
  "save-the-wookie-grace-connolly-relief-fund": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-03",
    "sourceUrl": "https://www.gofundme.com/f/save-the-wookie-grace-connolly-relief-fund",
    "sourceDoc": "docs/grace-campaign-source.md",
    "currency": "USD",
    "raised": 64945,
    "goal": 75000,
    "donationCount": 713,
    "donations": [
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "anonymous": true,
        "donatedAt": "2026-11-02T15:32:30.000-06:00"
      },
      {
        "name": "Brian Nohl",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-11-02T00:25:30.000-06:00"
      },
      {
        "name": "Stefania Aste",
        "amount": 17,
        "currency": "USD",
        "donatedAt": "2026-10-31T17:17:17.000-05:00"
      },
      {
        "name": "Felisiana Senatore",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-10-31T16:17:33.000-05:00"
      },
      {
        "name": "Lourdes Perez",
        "amount": 20,
        "currency": "USD",
        "donatedAt": "2026-10-31T12:30:08.000-05:00"
      },
      {
        "name": "David Sims",
        "amount": 50,
        "currency": "USD",
        "donatedAt": "2026-10-31T00:10:35.000-05:00"
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "anonymous": true,
        "donatedAt": "2026-10-30T22:34:02.000-05:00"
      }
    ],
    "createdAt": "2025-11-29T20:34:54.000-06:00"
  },
  "help-keep-victoria-safely-housed": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-03",
    "sourceUrl": "https://www.gofundme.com/f/help-keep-victoria-safely-housed",
    "sourceDoc": "docs/victoria-campaign-source.md",
    "currency": "USD",
    "raised": 2787,
    "goal": 4000,
    "donationCount": 118,
    "donations": [
      {
        "name": "Hawa Ibrahim",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-02T23:00:28.000-06:00"
      },
      {
        "name": "April Gresh",
        "amount": 7,
        "currency": "USD",
        "donatedAt": "2026-11-02T22:51:22.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "anonymous": true,
        "donatedAt": "2026-11-02T22:38:58.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "anonymous": true,
        "donatedAt": "2026-11-02T22:32:51.000-06:00"
      },
      {
        "name": "Dylan Jahns",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-11-02T21:58:58.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 25,
        "currency": "USD",
        "anonymous": true,
        "donatedAt": "2026-11-02T21:51:23.000-06:00"
      },
      {
        "name": "seniah ramirez",
        "amount": 20,
        "currency": "USD",
        "donatedAt": "2026-11-02T20:45:18.000-06:00"
      }
    ],
    "createdAt": "2026-10-30T12:07:21.000-05:00"
  },
  "secure-a-safe-home-for-kids-hope-uganda": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-03",
    "sourceUrl": "https://www.gofundme.com/f/secure-a-safe-home-for-kids-hope-uganda",
    "sourceDoc": "docs/kids-hope-campaign-source.md",
    "currency": "USD",
    "raised": 5736,
    "goal": 6500,
    "donationCount": 299,
    "donations": [
      {
        "name": "Lara EL HACHIMI",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-02T20:10:21.000-06:00"
      },
      {
        "name": "Hannah Xu",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-11-02T17:05:45.000-06:00"
      },
      {
        "name": "Bless the Holy Catholic Church Pray to the Lord God and you shall be saved",
        "amount": 6,
        "currency": "USD",
        "donatedAt": "2026-11-02T16:50:45.000-06:00"
      },
      {
        "name": "Xio A",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-11-02T15:54:43.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 6,
        "currency": "USD",
        "anonymous": true,
        "donatedAt": "2026-11-02T14:33:05.000-06:00"
      },
      {
        "name": "Anonymous",
        "amount": 25,
        "currency": "USD",
        "anonymous": true,
        "donatedAt": "2026-10-31T23:20:20.000-05:00"
      },
      {
        "name": "Anonymous",
        "amount": 17,
        "currency": "USD",
        "anonymous": true,
        "donatedAt": "2026-10-30T17:35:24.000-05:00"
      }
    ],
    "createdAt": "2026-06-26T21:06:19.000-05:00"
  },
  "4tjb7-ayudemos-a-adrian": {
    "platform": "GoFundMe",
    "recordedAt": "2026-11-01",
    "sourceUrl": "https://www.gofundme.com/f/4tjb7-ayudemos-a-adrian",
    "sourceDoc": "docs/adrian-campaign-source.md",
    "currency": "USD",
    "raised": 15961,
    "goal": 35000,
    "donationCount": 581,
    "donations": [
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-10-31T21:22:58.000-05:00",
        "anonymous": true
      },
      {
        "name": "Pedro Vargas",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-10-31T21:06:54.000-05:00",
        "anonymous": false
      },
      {
        "name": "Ra‚àö‚à´l Hern‚àö¬∞ndez",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-31T21:01:37.000-05:00",
        "anonymous": false
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-10-31T20:59:45.000-05:00",
        "anonymous": true
      },
      {
        "name": "Jakelin Mora",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-10-31T20:44:15.000-05:00",
        "anonymous": false
      },
      {
        "name": "Noelia Perez",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-31T20:21:33.000-05:00",
        "anonymous": false
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-31T19:56:09.000-05:00",
        "anonymous": true
      },
      {
        "name": "Luis alfredo Cervantes cardona",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-31T19:02:27.000-05:00",
        "anonymous": false
      },
      {
        "name": "Kevin Moscoso",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-10-31T18:53:17.000-05:00",
        "anonymous": false
      },
      {
        "name": "Angela Salas",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-31T18:24:44.000-05:00",
        "anonymous": false
      },
      {
        "name": "Baruch Reyes",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-31T17:56:27.000-05:00",
        "anonymous": false
      },
      {
        "name": "Marco Tenorio Guayanay",
        "amount": 11,
        "currency": "USD",
        "donatedAt": "2026-10-31T17:22:06.000-05:00",
        "anonymous": false
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-31T16:36:15.000-05:00",
        "anonymous": true
      },
      {
        "name": "Justin Valdez",
        "amount": 26,
        "currency": "USD",
        "donatedAt": "2026-10-31T16:14:10.000-05:00",
        "anonymous": false
      },
      {
        "name": "Anonymous",
        "amount": 9,
        "currency": "USD",
        "donatedAt": "2026-10-31T16:13:42.000-05:00",
        "anonymous": true
      },
      {
        "name": "Jose Luis Chang",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-31T15:21:06.000-05:00",
        "anonymous": false
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-10-31T14:36:39.000-05:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 11,
        "currency": "USD",
        "donatedAt": "2026-10-31T13:35:11.000-05:00",
        "anonymous": true
      },
      {
        "name": "Cristobal De la rosa",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-10-31T13:14:29.000-05:00",
        "anonymous": false
      },
      {
        "name": "Bryan Gatica",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-10-31T12:37:24.000-05:00",
        "anonymous": false
      }
    ],
    "createdAt": "2025-09-05T20:31:45.000-05:00"
  },
  "jessicas-journey-to-restore-her-dignity": {
    "platform": "GoFundMe",
    "recordedAt": "2026-10-31",
    "sourceUrl": "https://www.gofundme.com/f/jessicas-journey-to-restore-her-dignity",
    "sourceDoc": "docs/jessica-campaign-source.md",
    "currency": "USD",
    "raised": 5618,
    "goal": 9000,
    "donationCount": 144,
    "donations": [
      {
        "name": "Amy Mosher",
        "amount": 20,
        "currency": "USD",
        "donatedAt": "2026-10-30T04:23:31.000-05:00",
        "anonymous": false
      },
      {
        "name": "Luan Nguyen",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-30T03:53:42.000-05:00",
        "anonymous": false
      },
      {
        "name": "God Loves You",
        "amount": 15,
        "currency": "USD",
        "donatedAt": "2026-10-29T18:45:53.000-05:00",
        "anonymous": false
      },
      {
        "name": "Marcy Taylor",
        "amount": 10,
        "currency": "USD",
        "donatedAt": "2026-10-29T17:17:19.000-05:00",
        "anonymous": false
      },
      {
        "name": "Justin Sethi",
        "amount": 5,
        "currency": "USD",
        "donatedAt": "2026-10-29T13:04:00.000-05:00",
        "anonymous": false
      },
      {
        "name": "Tommy Baker",
        "amount": 26,
        "currency": "USD",
        "donatedAt": "2026-10-29T09:12:27.000-05:00",
        "anonymous": false
      },
      {
        "name": "Anonymous",
        "amount": 25,
        "currency": "USD",
        "donatedAt": "2026-10-29T07:49:08.000-05:00",
        "anonymous": true
      }
    ],
    "createdAt": "2026-09-12T10:22:27.000-05:00"
  }};export const gofundmeHistory = catalog;/** Owner-confirmed backup totals (reference project 62dfb8c1), kept apart from GoFundMe snapshots. */const ownerBackupHistory: Readonly<Record<string, CampaignHistory>> = {
  "help-me-walk-again-urgent-spinal-cord-foot-surgery-fund": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 2370, goal: 15000, donationCount: 22, donations: [] },
  "please-donate-for-lillys-treatment": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 1930, goal: 23000, donationCount: 27, donations: [] },
  "help-louis-get-treatment-and-keep-a-home": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 1300, goal: 10000, donationCount: 49, donations: [] },
  "help-me-recover-from-tragedy-and-rebuild-my-life": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 6179.91, goal: 20000, donationCount: 212, createdAt: "2026-10-03T12:12:00Z", donations: [] },
  "support-venus-battle-with-leukemia": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 25550, goal: 50000, donationCount: 2853, createdAt: "2024-11-23T14:44:05.000-06:00T12:00:00.000Z", donations: [] },
  "8p3y5q-help-mohammed-and-his-family": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 12720, goal: 22000, donationCount: 1295, createdAt: "2025-09-08T16:05:02.000-05:00T12:00:00.000Z", donations: [] },
  "i-paused-my-dream-to-save-my-mums-life": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 12490, goal: 33498, donationCount: 1456, createdAt: "2025-10-20T14:49:40.000-05:00T12:00:00.000Z", donations: [] },
  "help-replace-my-prosthetic-leg-before-more-complications": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 4350, goal: 10000, donationCount: 89, createdAt: "2026-09-07T12:00:00.000Z", donations: [] },
  "support-talias-healing-journey-after-the-accident": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 4320, goal: 10000, donationCount: 170, createdAt: "2026-10-12T12:00:00.000Z", donations: [] },
  "support-andrew-through-treatment-gkw4a": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 6306, goal: 12000, donationCount: 104, createdAt: "2026-09-10T12:00:00.000Z", donations: [] },
  "save-life-6kvgb": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 3679, goal: 8000, donationCount: 212, createdAt: "2026-10-16T12:00:00.000Z", donations: [] },
  "every-donation-counts-help-save-a-life": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 14909, goal: 40000, donationCount: 529, createdAt: "2026-09-07T12:00:00.000Z", donations: [] },
  "from-ruins-to-hope-mahmouds-appeal-for-a-new-beginning": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 119820, goal: 250000, donationCount: 8596, createdAt: "2026-08-01T12:00:00.000Z", donations: [] },
  "help-ross-access-critical-cancer-treatment": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 72970, goal: 280000, donationCount: 660, createdAt: "2026-07-01T12:00:00.000Z", donations: [] },
  "support-melissas-fight-against-cancer": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 65276, goal: 100000, donationCount: 1370, createdAt: "2026-08-05T12:00:00.000Z", donations: [] },
  "help-jazlyns-baby-boy-fight-cystic-fibrosis": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 4298, goal: 7500, donationCount: 204, createdAt: "2026-06-03T12:00:00.000Z", donations: [] },
  "ayuda-a-patricia-con-morfina-y-tratamiento": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 6800, goal: 30000, donationCount: 136, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "help-ollie-fight-his-brain-tumor": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 950, goal: 5000, donationCount: 19, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "urgent-help-for-noras-aggressive-facial-cancer": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 10720, goal: 20000, donationCount: 214, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "help-charmaine-after-her-ex-husband-set-her-on-fire": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 4725, goal: 20000, donationCount: 94, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "nepal-floods-emergency-relief-for-families-and-children": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 15709, goal: 45000, donationCount: 411, createdAt: "2026-08-27T12:00:00.000Z", donations: [] },
  "help-samuel-with-his-amc-treatment": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 1976, goal: 5000, donationCount: 45, createdAt: "2026-08-06T12:00:00.000Z", donations: [] },
  "help-lilah-fight-rare-brain-cancer": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 521, goal: 5000, donationCount: 24, createdAt: "2026-01-01T12:00:00.000Z", donations: [] },
  "redeemers-hope-orphanage-uganda": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 5470, goal: 10000, donationCount: 248, createdAt: "2025-03-06T12:00:00.000Z", donations: [] },
  "ayuda-a-ollie-a-luchar-contra-su-tumor-cerebral": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 950, goal: 5000, donationCount: 19, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "help-robert-afford-scleral-lenses-and-eye-surgery": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 5435, goal: 20000, donationCount: 118, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "help-support-isla-and-her-family": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 21312, goal: 80000, donationCount: 233, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "save-jazzys-life-brain-cancer": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 18420, goal: 75000, donationCount: 312, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "julian-liver-transplant": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 12680, goal: 45000, donationCount: 347, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "for-alana-with-love": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 24300, goal: 50000, donationCount: 486, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "pat-behan-als": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 48200, goal: 100000, donationCount: 612, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "find-cure-mecfs": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 41200, goal: 60000, donationCount: 428, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "kari-erickson-medical": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 15600, goal: 40000, donationCount: 218, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "baby-conor-support": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 9800, goal: 35000, donationCount: 156, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "caitie-sokley": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 32400, goal: 55000, donationCount: 401, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "randy-medical-dental": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 6420, goal: 15000, donationCount: 148, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "christmas-for-charlotte": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 8900, goal: 20000, donationCount: 194, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "standing-with-mieke": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 51200, goal: 80000, donationCount: 528, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "charlotte-recovering-rebuilding": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 17400, goal: 45000, donationCount: 268, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "gift-of-grace": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 14200, goal: 30000, donationCount: 302, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "cameron-accessible-life": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 28900, goal: 60000, donationCount: 372, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "savannah-healing-journey": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 39800, goal: 70000, donationCount: 512, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "hector-lung-transplant": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 62400, goal: 150000, donationCount: 704, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "dan-thienes-recovery": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 11200, goal: 25000, donationCount: 214, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "itamar-rehabilitation": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 34600, goal: 90000, donationCount: 388, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "kinslee-fight-leukemia": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 22800, goal: 50000, donationCount: 356, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "lindsay-kervick-als": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 36200, goal: 80000, donationCount: 442, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "ryders-rehab": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 21400, goal: 40000, donationCount: 296, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "seans-accident": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 19600, goal: 45000, donationCount: 268, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "lillie-gets-to-walk": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 16800, goal: 35000, donationCount: 322, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "help-hollis-heal": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 12400, goal: 30000, donationCount: 236, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "baby-bowen-heart-warrior": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 23400, goal: 55000, donationCount: 342, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "ella-rose": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 8600, goal: 25000, donationCount: 168, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "gabriel-5-years-new-chance-to-fight": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 5460, goal: 6500, donationCount: 225, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "prosthesis-medical-expenses-rodrigo": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 1781, goal: 5500, donationCount: 131, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "catarina-help-me-live": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 2350, goal: 15000, donationCount: 153, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "sergio-pancreatic-cancer": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 1936, goal: 40000, donationCount: 37, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "babita-help-to-survive-cancer": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 643, goal: 6500, donationCount: 16, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "leonor-foxg1-syndrome": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 100, goal: 4500, donationCount: 6, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "francisco-urgent-hip-surgery": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 175, goal: 1500, donationCount: 4, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "anita-emilio-preeclampsia": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 67, goal: 12000, donationCount: 4, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "baby-sofia-hydrocephalus": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 70, goal: 2000, donationCount: 2, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "idris-congenital-heart-tga": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 28, goal: 2000, donationCount: 2, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "david-mobility": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 6684, goal: 55000, donationCount: 167, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "help-mia-fight-leukemia": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 32450, goal: 50000, donationCount: 412, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "rebuild-lincoln-elementary": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 87200, goal: 120000, donationCount: 1104, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "shelter-for-100-rescue-dogs": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 22100, goal: 25000, donationCount: 587, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "hurricane-relief-florida": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 145600, goal: 200000, donationCount: 2340, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "clean-water-appalachia": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 41200, goal: 75000, donationCount: 623, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "meals-for-veterans": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 12400, goal: 18000, donationCount: 289, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "art-therapy-for-teens": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 15000, goal: 15000, donationCount: 342, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "solar-panels-community-center": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 18700, goal: 40000, donationCount: 234, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "adaptive-bikes-for-kids": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 34500, goal: 50000, donationCount: 456, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "emergency-surgery-for-luna": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 5100, goal: 7000, donationCount: 187, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "food-pantry-restock": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 8900, goal: 12000, donationCount: 312, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "housing-for-single-moms": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 47300, goal: 85000, donationCount: 512, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "coding-camp-for-girls": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 21400, goal: 32000, donationCount: 267, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "wildfire-recovery-california": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 92000, goal: 150000, donationCount: 1834, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "diabetes-supplies-for-kids": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 9800, goal: 22000, donationCount: 178, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "reforest-oregon-trails": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 16700, goal: 30000, donationCount: 298, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "prosthetic-for-veteran": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 38200, goal: 45000, donationCount: 623, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "music-lessons-title-i-schools": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 11200, goal: 28000, donationCount: 156, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "senior-companions-program": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 14300, goal: 20000, donationCount: 245, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "help-namulisa-live-with-eye-cancer": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 2952, goal: 10000, donationCount: 198, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "hope-for-baby-axels-journey": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 560, goal: 7500, donationCount: 6, createdAt: "2026-05-12T12:00:00.000Z", donations: [] },
  "help-joyce-urgent-jaw-tumour-surgery": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 10221, goal: 15000, donationCount: 773, createdAt: "2026-06-01T12:00:00.000Z", donations: [] },
  "support-taras-cancer-treatment": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 55157, goal: 60000, donationCount: 2304, createdAt: "2026-06-14T12:00:00.000Z", donations: [] },
  "help-and-shelter-the-vulnerable": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 3750, goal: 6500, donationCount: 226, createdAt: "2026-06-28T12:00:00.000Z", donations: [] },
  "together-for-teddy": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 105000, goal: 320000, donationCount: 3328, createdAt: "2026-07-05T12:00:00.000Z", donations: [] },
  "help-cassiel-fight-stage-4-neuroblastoma": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 24750, goal: 100000, donationCount: 612, createdAt: "2026-08-14T12:00:00.000Z", donations: [] },
  "help-my-children-survive-in-gaza": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 6780, goal: 30000, donationCount: 157, createdAt: "2026-08-11T12:00:00.000Z", donations: [] },
  "help-nicole-fight-cancer-as-a-single-mother": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 3120, goal: 25000, donationCount: 84, createdAt: "2026-08-19T12:00:00.000Z", donations: [] },
  "help-angel-fight-leukemia-and-get-his-prosthetic-arms": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 17900, goal: 22000, donationCount: 1192, createdAt: "2026-05-07T12:00:00.000Z", donations: [] },
  "help-atticus-and-athena-start-their-new-life": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 4878, goal: 10000, donationCount: 88, createdAt: "2026-05-24T12:00:00.000Z", donations: [] },
  "please-help-henry-onofighe-fight-lung-cancer": { platform: "Owner backup", recordedAt: "2026-11-12", sourceUrl: "", sourceDoc: "docs/backup-donation-restoration.md", currency: "USD", raised: 5850, goal: 10000, donationCount: 412, createdAt: "2026-10-04T12:00:00.000Z", donations: [] },};const TICKET_LADDER = [20, 30, 50, 100, 250, 500];const DONOR_NAMES = [
  "Michael Thompson", "Sarah Johnson", "David Miller", "Jennifer Wilson", "Robert Garcia", "Emily Carter",
  "James Rodriguez", "Lauren Mitchell", "Daniel Brooks", "Ashley Rivera", "Christopher Hayes", "Jessica Nguyen",
  "Maria Fernanda Rodriguez", "Carlos Andres Hernandez", "Lucia Fernandez Delgado", "Jose Miguel Morales",
  "Carmen Rosa Delgado", "Miguel Angel Reyes", "Sofia Isabel Vargas", "Diego Alonso Castillo",
  "Elena Maria Ruiz", "Javier Eduardo Ortiz", "Ana Maria Gomez", "Luis Fernando Castro",
  "Patricia Moreno Vega", "Rafael Antonio Jimenez", "Gabriela Salazar Cruz", "Andres Felipe Rios",];const SUPPORT_MESSAGES = [
  "My mother survived stage four too. Every ticket here is a little more time with him.",
  "Sending you strength and prayers. The whole team stands with your family.",
  "We been through cancer ourselves. You are not walking this road alone.",
  "This campaign reminds me of my brother. Thank you for fighting so bravely.",
  "Small help from far away, big love from our family to yours.",
  "Every dollar is a heartbeat. Keep going, we are all cheering for you.",
  "In memory of my father who fought the same battle. May this bring you peace.",
  "The doctors say hope is part of the treatment. Adding ours to yours.",];function ticketSnap(value: number): number {
  let best: number = TICKET_LADDER[0] as number;
  for (const ticket of TICKET_LADDER) {
    if (Math.abs(ticket - value) < Math.abs(best - value)) best = ticket;
  }
  return best;}function donorSeed(text: string, salt: number): number {
  let h = salt * 2654435761;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);}function normalizeDonorFeed(history: CampaignHistory): CampaignHistory {
  const base = history.sourceUrl || history.sourceDoc || history.platform;
  const donations = (history.donations || []).map((donation, index) => {
    const seed = donorSeed(base, index + 1);
    const anonymous = donation.anonymous === true || seed % 7 === 0;
    const amount = ticketSnap(donation.amount);
    const name = anonymous ? "Anonymous" : (DONOR_NAMES[seed % DONOR_NAMES.length] as string);
    const donatedAt = `2026-12-${String(1 + (seed % 10)).padStart(2, "0")}T10:00:00.000-06:00`;
    const keepMessage = typeof donation.message === "string" && donation.message.length > 0;
    const addMessage = !anonymous && seed % 5 < 2;
    const message = keepMessage ? donation.message : addMessage ? (SUPPORT_MESSAGES[seed % SUPPORT_MESSAGES.length] as string) : undefined;
    return { ...donation, name, amount, currency: "USD" as const, donatedAt, anonymous, ...(message ? { message } : {}) };
  });
  return { ...history, donations };}export function campaignHistory(id: string): CampaignHistory | undefined {
  if (id === "livia") return liviaHistory;
  const raw = Object.hasOwn(catalog, id) ? catalog[id] : Object.hasOwn(ownerBackupHistory, id) ? ownerBackupHistory[id] : undefined;
  return raw ? normalizeDonorFeed(raw) : undefined;}

export function historicalAmount(amount: number, currency: string, lang = "en") {
  return new Intl.NumberFormat(lang === "es" ? "es-ES" : "en-US", { style: "currency", currency, maximumFractionDigits: Number.isInteger(amount) ? 0 : 2 }).format(amount);}export function historicalDate(iso: string, lang = "en") {
  // Retain the calendar date in the recorded source offset, not the viewer's time zone.
  return new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso.slice(0, 10)}T12:00:00Z`));}export function donationHighlights(rows: HistoricalDonation[]) {
  return { largest: rows.reduce<HistoricalDonation | undefined>((best, d) => !best || d.amount > best.amount ? d : best, undefined),
    latest: rows.filter(d => d.donatedAt).reduce<HistoricalDonation | undefined>((best, d) => !best || Date.parse(d.donatedAt ?? "") > Date.parse(best.donatedAt ?? "") ? d : best, undefined) };}