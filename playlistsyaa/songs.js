const PLAYLIST_DATA = {
    // 1. Folder Utama: NewJeans
    newjeans: [
        // ERA 1: 1st EP 'New Jeans'
        { title: "Attention", artist: "NewJeans", img: "newjeanspics/attention.jpg", spotify: "https://open.spotify.com/intl-id/track/2pIUpMhHL6L9Z5lnKxJJr9?si=cf7d9a8648834b6b", youtube: "https://youtu.be/js1CtxSY38I?si=bEb2CABkwNnwg4Ea" },
        { title: "Attention (Performance ver.)", artist: "NewJeans", img: "newjeanspics/attention.jpg", spotify: "https://open.spotify.com/intl-id/track/2pIUpMhHL6L9Z5lnKxJJr9?si=cf7d9a8648834b6b", youtube: "https://youtu.be/x8RIixqumUc?si=_6KUSXcJ8I2aQu8K" },
        { title: "Hype Boy (Performance ver. 1)", artist: "NewJeans", img: "newjeanspics/hypeboy.jpg", spotify: "https://open.spotify.com/intl-id/track/0a4MMyCrzT0En247IhqZbD?si=ed3dfbab0b2d453d", youtube: "https://youtu.be/11cta61wi0g?si=R_FfcMYpFDcLG-4A" },
        { title: "Hype Boy (Performance ver. 2)", artist: "NewJeans", img: "newjeanspics/hypeboy.jpg", spotify: "https://open.spotify.com/intl-id/track/0a4MMyCrzT0En247IhqZbD?si=ed3dfbab0b2d453d", youtube: "https://youtu.be/S4UEJePR0UE?si=GlzqU9e0T4v6xt60" },
        { title: "Hype Boy (Special Performance)", artist: "NewJeans", img: "newjeanspics/hypeboy.jpg", spotify: "https://open.spotify.com/intl-id/track/0a4MMyCrzT0En247IhqZbD?si=ed3dfbab0b2d453d", youtube: "https://youtu.be/Gw2jHej29QE?si=kEyUesKdqwQ_P_Hy" },
        { title: "Hype Boy (Minji ver.)", artist: "NewJeans", img: "newjeanspics/hypeboy.jpg", spotify: "https://open.spotify.com/intl-id/track/0a4MMyCrzT0En247IhqZbD?si=ed3dfbab0b2d453d", youtube: "https://youtu.be/Rrf8uQFvICE?si=cfD6Dm7ssmKUq58O" },
        { title: "Hype Boy (Hanni ver.)", artist: "NewJeans", img: "newjeanspics/hypeboy.jpg", spotify: "https://open.spotify.com/intl-id/track/0a4MMyCrzT0En247IhqZbD?si=ed3dfbab0b2d453d", youtube: "https://youtu.be/jM-K-h9gUdM?si=CjJ9B3KzIs4BKynh" },
        { title: "Hype Boy (Danielle & Haerin ver.)", artist: "NewJeans", img: "newjeanspics/hypeboy.jpg", spotify: "https://open.spotify.com/intl-id/track/0a4MMyCrzT0En247IhqZbD?si=ed3dfbab0b2d453d", youtube: "https://youtu.be/9wUKhEgnllc?si=HBWkcwZiUKEXzd-e" },
        { title: "Hype Boy (Hyein ver.)", artist: "NewJeans", img: "newjeanspics/hypeboy.jpg", spotify: "https://open.spotify.com/intl-id/track/0a4MMyCrzT0En247IhqZbD?si=ed3dfbab0b2d453d", youtube: "https://youtu.be/j6r7Px6w2ik?si=BKzdEuv5NxBvGg-h" },
        { title: "Hurt", artist: "NewJeans", img: "newjeanspics/hurt.jpg", spotify: "https://open.spotify.com/intl-id/track/5expoVGQPvXuwBBFuNGqBd?si=f536a352e09d4828", youtube: "https://youtu.be/tVIXY14aJms?si=5kKrfygP4LG_MezG" },
        { title: "Cookie", artist: "NewJeans", img: "newjeanspics/cookie.jpg", spotify: "https://open.spotify.com/intl-id/track/2DwUdMJ5uxv20EhAildreg?si=a66b4c9339f84b5c", youtube: "https://youtu.be/VOmIplFAGeg?si=o47T_IulPSBxUM08" },

        // ERA 2: 'Ditto' & 'OMG'
        { title: "Ditto (Side A)", artist: "NewJeans", img: "newjeanspics/ditto.jpg", spotify: "https://open.spotify.com/intl-id/track/3r8RuvgbX9s7ammBn07D3W?si=075a8003fc684f2e", youtube: "https://youtu.be/pSUydWEqKwE?si=h-RXcpQEbRmSCzXV" },
        { title: "Ditto (Side B)", artist: "NewJeans", img: "newjeanspics/ditto.jpg", spotify: "https://open.spotify.com/intl-id/track/3r8RuvgbX9s7ammBn07D3W?si=075a8003fc684f2e", youtube: "https://youtu.be/V37TaRdVUQY?si=VOeQRm_NhZecgisX" },
        { title: "OMG", artist: "NewJeans", img: "newjeanspics/omg.jpg", spotify: "https://open.spotify.com/intl-id/track/65FftemJ1DbbZ45DUfHJXE?si=aa327243a3544176", youtube: "https://youtu.be/_ZAgIHmHLdc?si=pbX1IMeknp6tm_XX" },
        { title: "OMG (Performance ver. 1)", artist: "NewJeans", img: "newjeanspics/omg.jpg", spotify: "https://open.spotify.com/intl-id/track/65FftemJ1DbbZ45DUfHJXE?si=aa327243a3544176", youtube: "https://youtu.be/sVTy_wmn5SU?si=aeRa4ps1I1JKTMjv" },
        { title: "OMG (Performance ver. 2)", artist: "NewJeans", img: "newjeanspics/omg.jpg", spotify: "https://open.spotify.com/intl-id/track/65FftemJ1DbbZ45DUfHJXE?si=aa327243a3544176", youtube: "https://youtu.be/dgKui19_rU0?si=WbdrVSLb8a2pEOUR" },
        { title: "OMG (Performance ver. 3)", artist: "NewJeans", img: "newjeanspics/omg.jpg", spotify: "https://open.spotify.com/intl-id/track/65FftemJ1DbbZ45DUfHJXE?si=aa327243a3544176", youtube: "https://youtu.be/eKZzOcgN4AI?si=TlGvyQHsivqWwH3b" },

        // ERA 3: 'Zero'
        { title: "Zero", artist: "NewJeans", img: "newjeanspics/zero.jpg", spotify: "https://open.spotify.com/intl-id/track/5LMoKDVzW2kDneNu2UbspP?si=07b38e569c4943fa", youtube: "https://youtu.be/XIOoqJyx8E4?si=bmFmA7ehJAcff81Y" },
        { title: "Zero (Performance ver.)", artist: "NewJeans", img: "newjeanspics/zero.jpg", spotify: "https://open.spotify.com/intl-id/track/5LMoKDVzW2kDneNu2UbspP?si=07b38e569c4943fa", youtube: "https://youtu.be/DrNtuAgwWgQ?si=GsSzRGW-11kqWuQL" },

        // ERA 4: 2nd EP 'Get Up'
        { title: "New Jeans", artist: "NewJeans", img: "newjeanspics/newjeans.jpg", spotify: "https://open.spotify.com/intl-id/track/6rdkCkjk6D12xRpdMXy0I2?si=a50c4256e0204502", youtube: "https://youtu.be/kcelgrGY1h8?si=cR58MUtENjU7RFLR" },
        { title: "Super Shy", artist: "NewJeans", img: "newjeanspics/supershy.jpg", spotify: "https://open.spotify.com/intl-id/track/5sdQOyqq2IDhvmx2lHOpwd?si=29a18d3cbcad4ecc", youtube: "https://youtu.be/ArmDp-zijuc?si=oOhLt6_O4kUmXi5u" },
        { title: "Cool With You (Side A)", artist: "NewJeans", img: "newjeanspics/coolwithyou.jpg", spotify: "https://open.spotify.com/intl-id/track/02wk5BttM0QL38ERjLPQJB?si=99f1600edf0e43fc", youtube: "https://youtu.be/zsYSSVoQnP4?si=npQ-UQpgod7rc-Id" },
        { title: "Cool With You (Side B)", artist: "NewJeans", img: "newjeanspics/coolwithyou.jpg", spotify: "https://open.spotify.com/intl-id/track/02wk5BttM0QL38ERjLPQJB?si=99f1600edf0e43fc", youtube: "https://youtu.be/nJDMAjwxthM?si=3weZRTuUPMZlyWCh" },
        { title: "Cool With You (Performance ver.)", artist: "NewJeans", img: "newjeanspics/coolwithyou.jpg", spotify: "https://open.spotify.com/intl-id/track/02wk5BttM0QL38ERjLPQJB?si=99f1600edf0e43fc", youtube: "https://youtu.be/kKsivrgoyDw?si=-kEygcvp6Z6E9Uzj" },
        { title: "ETA", artist: "NewJeans", img: "newjeanspics/eta.jpg", spotify: "https://open.spotify.com/intl-id/track/56v8WEnGzLByGsDAXDiv4d?si=04741c3257a542c7", youtube: "https://youtu.be/jOTfBlKSQYY?si=quq1cjrf8oUGl7Q8" },
        { title: "ETA (Performance ver.)", artist: "NewJeans", img: "newjeanspics/eta.jpg", spotify: "https://open.spotify.com/intl-id/track/56v8WEnGzLByGsDAXDiv4d?si=04741c3257a542c7", youtube: "https://youtu.be/s4Ow55AbdCg?si=9H4UrbO3BwK5LU_T" },
        { title: "Get Up", artist: "NewJeans", img: "newjeanspics/getup.jpg", spotify: "https://open.spotify.com/intl-id/track/1wUnuiXMMvhudmzvcCtlZP?si=b45d773c612941ab", youtube: "https://youtu.be/SXM1q0CTfew?si=flWb_iuUgMsXHTwc" },
        { title: "ASAP", artist: "NewJeans", img: "newjeanspics/asap.jpg", spotify: "https://open.spotify.com/intl-id/track/5fpyAakgFOm4YTXkgfPzvV?si=b61ab2dd60f24425", youtube: "https://youtu.be/dJdqn5v4Dkw?si=-mYUnJVetL_x4-hD" },

        // ERA 5: 'How Sweet' & 'Supernatural'
        { title: "Bubble Gum", artist: "NewJeans", img: "newjeanspics/bubblegum.jpg", spotify: "https://open.spotify.com/intl-id/track/19D8LNpWwIPpi6hs9BG7dq?si=4b20858ef6a24040", youtube: "https://youtu.be/ft70sAYrFyY?si=cuBeLh79Vae8xNVl" },
        { title: "How Sweet", artist: "NewJeans", img: "newjeanspics/howsweet.jpg", spotify: "https://open.spotify.com/intl-id/track/38tXZcL1gZRfbqfOG0VMTH?si=6e97f13001814fbd", youtube: "https://youtu.be/Q3K0TOvTOno?si=RI4rTBn17MNk9U1Z" },
        { title: "Right Now", artist: "NewJeans", img: "newjeanspics/rightnow.jpg", spotify: "https://open.spotify.com/intl-id/track/58Q3FZFs1YXPpliWQB5kXB?si=daad921968b44937", youtube: "https://youtu.be/UagOXpNCc10?si=Gk22ZqmC_FQchUsQ" },
        { title: "Supernatural (Part 1)", artist: "NewJeans", img: "newjeanspics/supernatural.jpg", spotify: "https://open.spotify.com/intl-id/track/5ocSQW5sIUIOFojwXEz9Ki?si=52c02096403e422b", youtube: "https://youtu.be/ZncbtRo7RXs?si=gtqvkgBuNdO-0TFb" },
        { title: "Supernatural (Part 2)", artist: "NewJeans", img: "newjeanspics/supernatural.jpg", spotify: "https://open.spotify.com/intl-id/track/5ocSQW5sIUIOFojwXEz9Ki?si=52c02096403e422b", youtube: "https://youtu.be/A4S8zl50AdM?si=yn2alZGVGrKdQW7u" }
    ],

    // 2. Sub-folder Olivia: You Seem Pretty Sad For A Girl So In Love
    olivia_yspsfagsil: [
        { title: "Drop Dead", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/0yO9QD2Ga7eUzqnNYsSSPo?si=206b94b990014d31", youtube: "https://youtu.be/y_KdWNd7O88?si=_xG50ElIFaQipl9z" },
        { title: "Stupid Song", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/4LfCY65LvojKjWEnU7fNN4?si=5655cf1260c94817", youtube: "https://youtu.be/XPrg3MqoJTc?si=LlnSfjZOORe16MUD" },
        { title: "Honeybee", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/407LgLkk1uM3wMO6jVRe0a?si=82de1462dce746aa", youtube: "https://youtu.be/OrNTGMmSpz0?si=gWr1qRrJd3eXX0Kl" },
        { title: "Maggots For Brains", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/22l7ocwYpEYGvYpM9T2C5K?si=eb08b36c9aab4ee3", youtube: "https://youtu.be/ak7nZ5J2E5k?si=NaxtoqT75ZHA-Ecj" },
        { title: "U + Me = <3", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/6Hdc3IQeyCxG5d14uAcwQW?si=7dc05bafeb004656", youtube: "https://youtu.be/T_UEawa2wCk?si=5hIWyAzEgrlqknyQ" },
        { title: "My Way", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/4Ilw2lD6z4WBqh65vUUZUf?si=2969901839074f37", youtube: "https://youtu.be/9YMJ-U1dR04?si=m8fF3WWbQwGlm6Ug" },
        { title: "Purple", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/4XYCWx98N3h7Y4FtDFmpd5?si=71127937fb324e7c", youtube: "https://youtu.be/t4iILTZFn2Q?si=esAQgTFD5syi48_P" },
        { title: "The Cure", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/55pBIZO1cqoldeqpp5WR7H?si=6605a0a6284f4f5a", youtube: "https://youtu.be/cmzCwz4NkOA?si=rFO4sMMG-k8VA7zP" },
        { title: "Begged", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/3BnMfPPWs59CVfcQ8CcdfR?si=61fdf388fe1b4dff", youtube: "https://youtu.be/bucJiXhxoCg?si=MscyIqni5BJSpTir" },
        { title: "What’s Wrong With Me", artist: "Olivia Rodrigo, Robert Smith", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/1W7023CuJrWPbD4q2Sipoh?si=906bfea17c7047c8", youtube: "https://youtu.be/8cXUpBguRTA?si=l6KfMWSM2twnXU7i" },
        { title: "Less", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/1LmRAxdZUEM9xc2wNivy1y?si=bd8faec5a4f84424", youtube: "https://youtu.be/gyAlICIHUdU?si=w_BbySnBAsnxUn0j" },
        { title: "Expectations", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/25nbeJzxF3dwvtTq57QKZi?si=8698cdc62836480a", youtube: "https://youtu.be/RaSCeuWZ70s?si=UTqj1l_PIhEg0i7y" },
        { title: "Cigarette Smoke", artist: "Olivia Rodrigo", img: "playlistpics/yspsfagsil.jpg", spotify: "https://open.spotify.com/intl-id/track/0e4u0sFRGxHL4U2iFBrUvZ?si=8335f76e331a466f", youtube: "https://youtu.be/ldmwAfO_jVs?si=Qp3ziLmWOgoUy5W3" }
    ],

    // 3. Sub-folder Olivia: GUTS
    olivia_guts: [
        { title: "vampire", artist: "Olivia Rodrigo", img: "oliviarodrigo/vampire.jpg", spotify: "https://open.spotify.com/track/1kuGVB7EU95pJObxwvfwKS", youtube: "https://youtu.be/RlPNh_PBZb4" }
    ],

    // Sub-folder Ariana: eternal sunshine (slightly deluxe and also live)
    ariana_eternalsunshine: [
        { title: "intro (end of the world)", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/7EhJMeBeptBfJh8kkjZXjw?si=fc0831f7f9f54fa4", youtube: "https://youtu.be/BAPq6RXVIgI?si=tt_ThuKYdeC3LMxa" },
        { title: "bye", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/3ogYLHbcHcJnbc16dAjhjt?si=20c016749d154ca2", youtube: "https://youtu.be/cwSl2KUYjyk?si=uDGrGHWiHD3j99aH" },
        { title: "don't wanna break up again", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/21SiVKUZKwWmL5C64G3R3e?si=2ab5dc29c67c492d", youtube: "https://youtu.be/t2AaGZatyxU?si=SxXMQ86FzBEsO3Zc" },
        { title: "Saturn Returns Interlude", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/3TZzy5oBF3JQ7U1iZtfN5v?si=3f436954076b40ae", youtube: "https://youtu.be/-S9_1ng9DPc?si=v19NeC3wKUHwoyo1" },
        { title: "eternal sunshine", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/0XhDSaTM3SzZfyP4DLQQyr?si=64023515f5db4079", youtube: "https://youtu.be/1Wrt8Xh_Djw?si=UQLX9Of-NpErzNB_" },
        { title: "supernatural", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/1MrnFWBjQCaaeOc7dhR8Bc?si=b6b9bb8df31847fc", youtube: "https://youtu.be/ktAFXz5Tc00?si=joY3JrVu-I9CICII" },
        { title: "true story", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/2Nq87hLQ4cUKNQTdpnnaRr?si=a6c9103e3c5a480b", youtube: "https://youtu.be/4omqUTZu5rQ?si=IYf9Fws7YmYotkCA" },
        { title: "the boy is mine", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/46ss5XTo2UVPp1rfFTBQRl?si=07aa5824977a4a1b", youtube: "https://youtu.be/LrUm1UKwwiw?si=lcZFJEIotbWBslJV" },
        { title: "yes, and?", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/74EQXvUUmicEZB0OcsAKVi?si=33b7a15ffb774192", youtube: "https://youtu.be/EtamqTN6zWQ?si=pjGkZjuQu4LE5zP4" },
        { title: "we can't be friends (wait for your love)", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/6Y318KtQcizvWEI1cJhNiN?si=9954294ea8d64387", youtube: "https://youtu.be/9Gduk7Zjem4?si=gD_76GB7o9h2sgyO" },
        { title: "i wish i hated you", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/07IzLNKVhhGrLQ971uezZ8?si=ce435a8ea33a418a", youtube: "https://youtu.be/Tc7HR6OZSyo?si=HDs9aSX2nwQBNaFO" },
        { title: "imperfect for you", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/25nMgOon23lfJOXAFfabFK?si=7a928a332c244a85", youtube: "https://youtu.be/XEWIwhlsCwo?si=l4fri59yPeMUBfZJ" },
        { title: "ordinary things (feat. Nonna)", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/4mHM5d2fK3n8xgymjf92w2?si=d49df175150b4735", youtube: "https://youtu.be/LuAdCwLzupI?si=F1-MvnlUOGm4kURf" }
    ],

    // 4. Favorites (on repeat) — tambahin lagu A–Z favoritmu di sini!
    favorites: [
        { title: "Merry Christmas, Please Don't Call", artist: "Bleachers", img: "playlistpics/merrychristmaspleasedontcall.jpg", spotify: "https://open.spotify.com/intl-id/track/0UOG0zUn7t8m8QcxfzR7AH?si=d88c15771f3e48ac", youtube: "https://youtu.be/aMqOtlVwQYM?si=YgqimDu_TjOXc418" },
        { title: "Merry Christmas, I Miss You", artist: "Alex Sampson", img: "playlistpics/merrychristmasimissyou.jpg", spotify: "https://open.spotify.com/intl-id/track/2GFrDW0pEXpjbNrKvFYI8k?si=0001b7e1f78f4065", youtube: "https://youtu.be/gwmIfKy7kEQ?si=HZFrf2Rp8P_Zdpvn" },
        { title: "Shape of My Heart", artist: "Backstreet Boys", img: "playlistpics/shapeofmyheart.jpg", spotify: "https://open.spotify.com/intl-id/track/35o9a4iAfLl5jRmqMX9c1D?si=5c16a8f73f4d467a", youtube: "https://youtu.be/BLhIcQMaaTI?si=dBZAW4-d-tZ7lYJF" },
        { title: "The Man Who Can't Be Moved", artist: "The Script", img: "playlistpics/themanwhocantbemoved.jpg", spotify: "https://open.spotify.com/intl-id/track/3nqqDo8CcCLke3ZoTgiOKf?si=1380a9a5804b499c", youtube: "https://youtu.be/5TNDs_2Ar5g?si=w1IL8hD6OHFObNyh" },
        { title: "back to friends", artist: "sombr", img: "playlistpics/backtofriends.jpg", spotify: "https://open.spotify.com/intl-id/track/0FTmksd2dxiE5e3rWyJXs6?si=def580fe2ca44cd2", youtube: "https://youtu.be/fOQ_-gZsnYQ?si=Ii-eZ7kWD71ZyzUr" },
        { title: "About You", artist: "The 1975", img: "playlistpics/aboutyou.jpg", spotify: "https://open.spotify.com/intl-id/track/3hEfpBHxgieRLz4t3kLNEg?si=372e5ab09fa94d0b", youtube: "https://youtu.be/tGv7CUutzqU?si=vAx4DTruU4D1S2Dd" },
        { title: "we can't be friends (wait for your love)", artist: "Ariana Grande", img: "playlistpics/eternalsunshine.jpg", spotify: "https://open.spotify.com/intl-id/track/51ZQ1vr10ffzbwIjDCwqm4?si=9b1db572004e4aa9", youtube: "https://youtu.be/9Gduk7Zjem4?si=Z3tT5HqIcGy4E-Go" },
        { title: "Harvey", artist: "Her's", img: "playlistpics/harvey.jpg", spotify: "https://open.spotify.com/intl-id/track/1zFbBrZmJr1Z49HYe84dBg?si=7d50617e5efb4a83", youtube: "https://youtu.be/T0Ry1m0Blug?si=jMy1O5Yqv0pYgkXt" },
        { title: "Sailor Song", artist: "Gigi Perez", img: "playlistpics/sailorsong.jpg", spotify: "https://open.spotify.com/intl-id/track/2262bWmqomIaJXwCRHr13j?si=348583be9a464c9f", youtube: "https://youtu.be/ic_Z3qZtKzI?si=ZFALL956OOQRu_NC" },
        { title: "XXL", artist: "LANY", img: "playlistpics/xxl.jpg", spotify: "https://open.spotify.com/intl-id/track/3l1grOhgJQG4E1E2MjfHWG?si=6ecba3f7a0574363", youtube: "https://youtu.be/Nb47q0_fnxE?si=p5sZw0VboHEbMLtg" }
    ]
};