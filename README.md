<div align="center">

# Mozakrty · مذاكرتي

**An animated Arabic study and worship companion for the browser.**

Focus sessions grow a tree, prayers and tasks earn points, and Mizo the little robot keeps you company.

### [Open the live site →](https://mozakrty-mizoo.web.app/)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-222?logo=javascript)
![No dependencies](https://img.shields.io/badge/dependencies-none-1f6b57)

<img src="docs/home-night.jpg" alt="Home page at night: focus timer under a starry sky, a growing tree, a mosque by a lake and Mizo the little robot" width="850">

</div>

## What it does

### Study
- **Focus timer** with adjustable study and break lengths. A star or the sun crosses the sky as the session runs.
- **Spaced review:** lessons and flashcards come back after 1, 3, 7, 14 and 30 days.
- **Exam planner:** enter the date and number of lessons, and it works out how many to study each day.
- **Daily and weekly tasks** that renew by themselves, plus one-off tasks.
- **Subjects and notes**, with a weekly schedule and autosave.

### Worship
- **Full Quran reader** with five reciters, Tafsir Al-Muyassar and a daily reading goal.
- **Memorization mode** that repeats verses and gradually hides words.
- **Prayer times** with an early-prayer bonus, for every Egyptian governorate and major cities in Saudi Arabia, Kuwait, the UAE and Jordan, with a daily prayer tracker.
- **Morning, evening and sleep adhkar** in full, with a counter for each one.
- **Daily sunan checklist** that adapts to the day of the week.
- **Hijri calendar** with the white days of each month and a fasting log.
- **Night prayer** section with a streak, the time of the last third, and short verses and hadiths.

### Motivation
- **Points, levels and a daily journey** with five stops to complete. Focus minutes between Fajr and noon count ten times.
- **Study rooms:** every live room is listed by name. The host names it, opens it to anyone or locks it with a code, and starts one shared timer. Everyone has a short to-do list that the room can see and only its owner can tick. No microphone and no chat.
- **Leaderboards** by day, week and month. Joining is optional and shows only a nickname and a total.
- **Mizo**, a character who suggests the next step, celebrates progress and delivers reminders.
- **Contemplation mode:** a quiet night sky with verses about creation. Tap a constellation to learn its name, or tap the sky to plant a star.

### Languages and data
- **Arabic and English**, switched from the header, with the layout mirrored to match.
- **Optional Google sign-in** keeps progress safe and in step across devices, merging changes instead of overwriting them.

## Screenshots

| Daylight sky | Daily journey |
|:---:|:---:|
| <img src="docs/home-day.jpg" alt="Home page in daylight"> | <img src="docs/journey.jpg" alt="Daily journey with five stops and the points card"> |
| **Exam planner** | **Quran reader** |
| <img src="docs/study.jpg" alt="Exam planner showing days left and lessons per day"> | <img src="docs/quran.jpg" alt="Quran reader with surah list and daily goal"> |
| **Adhkar counter** | **Contemplation mode** |
| <img src="docs/adhkar.jpg" alt="Morning adhkar with a tap counter"> | <img src="docs/contemplate.jpg" alt="Night sky with constellations and verses"> |

<div align="center">

**On mobile**

<img src="docs/mobile.jpg" alt="Three mobile screens: home, study and worship" width="850">

</div>

## How it is built

Plain HTML, CSS and JavaScript, with no framework and no build step. Optional sign-in and sync use Firebase Authentication and Cloud Firestore.

- The scenery, tree, constellations and Mizo are **SVG generated in code** and animated with CSS.
- The sky follows the **real prayer times** of the selected city: dawn, day, sunset and night.
- Progress is stored in `localStorage`; Quran text and custom backgrounds are kept in `IndexedDB`.
- The layout is right-to-left and responsive, has light and dark themes, and respects `prefers-reduced-motion`.

| File | Responsibility |
|---|---|
| `app.js` | State, timer, prayer times, Quran reader and audio |
| `scene.js`, `sky.js` | Animated scenery, night sky, contemplation mode and sunan |
| `mizo.js` | Points, levels and the Mizo character |
| `sections.js` | Section layouts, illustrations, daily journey and reminders |
| `adhkar.js`, `adh.js` | Adhkar texts and the counter |
| `worship.js` | Hijri dates, fasting, night prayer and point bonuses |
| `together.js` | Study rooms and leaderboards |
| `tools/import_members.py` | One-time import of older accounts into the owner's list |
| `i18n.js` | English translation layer |
| `sync.js`, `firestore.rules` | Google sign-in, cross-device merge and access rules |
| `visits.js` | Anonymous visit counter |
| `background.js`, `me.js` | Background picker and contact card |
| `study-timer/`, `adhkar/`, … and `guide.css` | Static Arabic guide pages, each linking to its section |

## Run it locally

```bash
git clone https://github.com/MarwaWaheed/mozakrty.git
cd mozakrty
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Privacy

Signing in is optional. The site keeps an anonymous visit count (a number that goes up by one, with nothing about the visitor) and one row per signed-in account with the person's name in the site, email, and first and last visit. Only the site owner can open these rows, and the sign-in and account windows say so. It uses no other analytics. Without an account, tasks, notes and progress stay in the visitor's own browser. After signing in with Google, the same data is also stored in Cloud Firestore, where the security rules let each user reach only their own document. Study rooms share a nickname, timer status and the room to-do list with the people in the room; the personal task list is shared only if its owner adds tasks from it. Every live room also shows its name, the host's nickname, the number of people and the session time to signed-in users; a locked room never shows its code or its members. The leaderboard, for those who join it, shares a nickname and point totals with signed-in users. Signing out clears the device, and the account and its data can be deleted from the account window. Other outside services are used only to load content such as Quran text, recitations, prayer times, fonts and images.

## Sources

- Quran text and tafsir: [AlQuran Cloud](https://alquran.cloud/api)
- Recitations and verse timings: [QuranicAudio](https://quranicaudio.com), [Quran.com](https://quran.com) and [MP3Quran](https://mp3quran.net), with [Islamic Network](https://islamic.network) as a fallback
- Prayer times: [AlAdhan](https://aladhan.com/prayer-times-api)
- Adhkar: *Hisn al-Muslim*, via [hisnmuslim.com](https://www.hisnmuslim.com)
- Optional photo backgrounds: [Unsplash](https://unsplash.com)

## Author

**Marwa Waheed**, Artificial Intelligence student, Robotics Department, Horus University

[GitHub](https://github.com/MarwaWaheed) · [LinkedIn](https://www.linkedin.com/in/marwa-waheed-33a249326)
