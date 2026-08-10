/* =========================================================
   SAFAR FM
   YouTube Playlist Player
   Playlist: PLTcUiwsYKXZ4
   ========================================================= */

const SAFAR_PLAYLIST_ID = "PLTcUiwsYKXZ4";

/* =========================================================
   DOM
   ========================================================= */

const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");

const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

const progressEl = document.getElementById("progress");
const currentEl = document.getElementById("current");
const totalEl = document.getElementById("total");

const vinyl = document.querySelector(".vinyl");
const vinylLabel = document.getElementById("vinylLabel");

const queueBtn = document.getElementById("queue");
const queueList = document.getElementById("queueList");
const closeQueueBtn = document.getElementById("closeQueue");

const shuffleBtn = document.getElementById("shuffle");
const repeatBtn = document.getElementById("repeat");

const likeBtn = document.getElementById("like");

const clockEl = document.getElementById("clock");
const listenerCountEl =
    document.getElementById("listenerCount");

const driveTextEl =
    document.getElementById("driveText");

const moodEl =
    document.getElementById("mood");

const mood2El =
    document.getElementById("mood2");

const queueCountEl =
    document.getElementById("queueCount");

const themeBtn =
    document.getElementById("themeBtn");

const app =
    document.getElementById("app");


/* =========================================================
   STATE
   ========================================================= */

let player = null;

let youtubeReady = false;

let currentIndex = 0;

let playlist = [];

let shuffleEnabled = false;

let repeatEnabled = false;

let liked = false;


/* =========================================================
   YOUTUBE API
   ========================================================= */

function loadYouTubeAPI() {

    if (
        window.YT &&
        window.YT.Player
    ) {
        createYouTubePlayer();
        return;
    }

    window.onYouTubeIframeAPIReady =
        createYouTubePlayer;

    const script =
        document.createElement("script");

    script.src =
        "https://www.youtube.com/iframe_api";

    script.async = true;

    document.head.appendChild(script);
}


/* =========================================================
   CREATE YOUTUBE PLAYER
   ========================================================= */

function createYouTubePlayer() {

    if (player) {
        return;
    }

    let host =
        document.getElementById(
            "youtube-player"
        );

    /*
     * Create the host automatically if
     * you haven't added it to HTML yet.
     */

    if (!host) {

        host =
            document.createElement("div");

        host.id =
            "youtube-player";

        document.body.appendChild(host);
    }


    player =
        new YT.Player(
            "youtube-player",
            {

                width: "200",

                height: "200",

                playerVars: {

                    autoplay: 0,

                    controls: 1,

                    rel: 0,

                    playsinline: 1,

                    listType:
                        "playlist",

                    list:
                        SAFAR_PLAYLIST_ID
                },


                events: {

                    onReady:
                        onPlayerReady,

                    onStateChange:
                        onPlayerStateChange,

                    onError:
                        onPlayerError
                }
            }
        );
}


/* =========================================================
   PLAYER READY
   ========================================================= */

function onPlayerReady() {

    youtubeReady = true;

    player.loadPlaylist({

        listType: "playlist",

        list: SAFAR_PLAYLIST_ID,

        index: 0

    });

    updatePlayButton();

    updateCurrentSong();

    syncPlaylist();

}


/* =========================================================
   PLAYER STATE
   ========================================================= */

function onPlayerStateChange(event) {

    if (!youtubeReady) {
        return;
    }


    const state =
        event.data;


    if (
        state ===
        YT.PlayerState.PLAYING
    ) {

        updateCurrentSong();

        updatePlayButton();

        startVinyl();

        syncPlaylist();

        return;
    }


    if (
        state ===
        YT.PlayerState.PAUSED
    ) {

        updatePlayButton();

        stopVinyl();

        return;
    }


    if (
        state ===
        YT.PlayerState.ENDED
    ) {

        stopVinyl();

        if (repeatEnabled) {

            player.seekTo(
                0,
                true
            );

            player.playVideo();

            return;
        }

        /*
         * Normally YouTube will move to
         * the next item automatically.
         */

        setTimeout(
            () => {

                updateCurrentSong();

                syncPlaylist();

            },
            300
        );

        return;
    }


    if (
        state ===
        YT.PlayerState.CUED
    ) {

        updateCurrentSong();

        updatePlayButton();

        syncPlaylist();
    }
}


/* =========================================================
   PLAYER ERROR
   ========================================================= */

function onPlayerError(event) {

    console.error(
        "YouTube player error:",
        event.data
    );


    if (titleEl) {

        titleEl.textContent =
            "Unable to play this song";
    }


    if (artistEl) {

        artistEl.textContent =
            "This YouTube video may not allow embedding";
    }
}


/* =========================================================
   CURRENT SONG
   ========================================================= */

function updateCurrentSong() {

    if (
        !player ||
        typeof player.getVideoData !==
            "function"
    ) {
        return;
    }


    const data =
        player.getVideoData();


    if (titleEl) {

        titleEl.textContent =
            data.title ||
            "Nothing playing";
    }


    if (artistEl) {

        artistEl.textContent =
            data.author ||
            "YouTube";
    }


    if (vinylLabel) {

        const firstLetter =
            (
                data.title ||
                "♪"
            )
            .trim()
            .charAt(0)
            .toUpperCase();


        vinylLabel.textContent =
            firstLetter || "♪";
    }


    if (
        player.getPlaylistIndex
    ) {

        currentIndex =
            player.getPlaylistIndex();
    }


    updateQueueHighlight();
}


/* =========================================================
   PLAY / PAUSE
   ========================================================= */

function togglePlay() {

    if (
        !youtubeReady ||
        !player
    ) {
        return;
    }


    const state =
        player.getPlayerState();


    if (
        state ===
        YT.PlayerState.PLAYING
    ) {

        player.pauseVideo();

    } else {

        player.playVideo();
    }
}


/* =========================================================
   NEXT
   ========================================================= */

function nextTrack() {

    if (
        !youtubeReady ||
        !player
    ) {
        return;
    }


    const list =
        player.getPlaylist();


    if (
        shuffleEnabled &&
        list &&
        list.length > 1
    ) {

        let nextIndex;


        do {

            nextIndex =
                Math.floor(
                    Math.random() *
                    list.length
                );

        } while (
            nextIndex ===
            currentIndex
        );


        currentIndex =
            nextIndex;


        player.playVideoAt(
            currentIndex
        );

        return;
    }


    player.nextVideo();
}


/* =========================================================
   PREVIOUS
   ========================================================= */

function previousTrack() {

    if (
        !youtubeReady ||
        !player
    ) {
        return;
    }


    const currentTime =
        player.getCurrentTime();


    /*
     * If the current song has played
     * for more than 5 seconds,
     * restart it.
     */

    if (
        currentTime > 5
    ) {

        player.seekTo(
            0,
            true
        );

        return;
    }


    player.previousVideo();
}


/* =========================================================
   PROGRESS
   ========================================================= */

function updateProgress() {

    if (
        !youtubeReady ||
        !player
    ) {
        return;
    }


    const duration =
        player.getDuration();


    const current =
        player.getCurrentTime();


    if (
        !duration ||
        duration <= 0
    ) {
        return;
    }


    const percentage =
        (
            current /
            duration
        ) * 100;


    if (progressEl) {

        progressEl.value =
            percentage;
    }


    if (currentEl) {

        currentEl.textContent =
            formatTime(
                current
            );
    }


    if (totalEl) {

        totalEl.textContent =
            formatTime(
                duration
            );
    }
}


function formatTime(seconds) {

    seconds =
        Math.floor(
            Number(seconds) || 0
        );


    const minutes =
        Math.floor(
            seconds / 60
        );


    const remaining =
        seconds % 60;


    return (
        minutes +
        ":" +
        String(
            remaining
        ).padStart(
            2,
            "0"
        )
    );
}


/* =========================================================
   SEEK
   ========================================================= */

function seekTrack() {

    if (
        !youtubeReady ||
        !player ||
        !progressEl
    ) {
        return;
    }


    const duration =
        player.getDuration();


    if (!duration) {
        return;
    }


    const percentage =
        Number(
            progressEl.value
        );


    const target =
        duration *
        (
            percentage / 100
        );


    player.seekTo(
        target,
        true
    );
}


/* =========================================================
   PLAY BUTTON UI
   ========================================================= */

function updatePlayButton() {

    if (!playBtn) {
        return;
    }


    if (
        !youtubeReady ||
        !player
    ) {

        playBtn.textContent =
            "▶";

        return;
    }


    const state =
        player.getPlayerState();


    if (
        state ===
        YT.PlayerState.PLAYING
    ) {

        playBtn.textContent =
            "❚❚";

    } else {

        playBtn.textContent =
            "▶";
    }
}


/* =========================================================
   VINYL
   ========================================================= */

function startVinyl() {

    if (!vinyl) {
        return;
    }


    vinyl.style.animationPlayState =
        "running";
}


function stopVinyl() {

    if (!vinyl) {
        return;
    }


    vinyl.style.animationPlayState =
        "paused";
}


/* =========================================================
   PLAYLIST
   ========================================================= */

function syncPlaylist() {

    if (
        !player ||
        typeof player.getPlaylist !==
            "function"
    ) {
        return;
    }


    const list =
        player.getPlaylist();


    if (
        Array.isArray(list)
    ) {

        playlist =
            list;

        currentIndex =
            player.getPlaylistIndex();


        updateQueueCount();

        renderQueue();
    }
}


/* =========================================================
   QUEUE COUNT
   ========================================================= */

function updateQueueCount() {

    if (!queueCountEl) {
        return;
    }


    const count =
        playlist.length;


    queueCountEl.textContent =
        count +
        (
            count === 1
                ? " song"
                : " songs"
        );
}


/* =========================================================
   QUEUE
   ========================================================= */

function renderQueue() {

    if (!queueList) {
        return;
    }


    if (
        playlist.length === 0
    ) {

        queueList.innerHTML =
            `
            <div class="queue-empty">
                Loading your road queue…
            </div>
            `;

        return;
    }


    queueList.innerHTML =
        playlist
            .map(
                (
                    videoId,
                    index
                ) => {

                    const active =
                        index ===
                        currentIndex;


                    return `
                        <button
                            type="button"
                            class="queue-item ${
                                active
                                    ? "active"
                                    : ""
                            }"
                            data-index="${index}"
                        >

                            <span class="queue-number">
                                ${String(
                                    index + 1
                                ).padStart(
                                    2,
                                    "0"
                                )}
                            </span>

                            <span class="queue-track">
                                ${
                                    active
                                        ? "Now playing"
                                        : "Track " +
                                          (
                                            index + 1
                                          )
                                }
                            }

                        </button>
                    `;
                }
            )
            .join("");


    queueList
        .querySelectorAll(
            ".queue-item"
        )
        .forEach(
            item => {

                item.addEventListener(
                    "click",
                    () => {

                        const index =
                            Number(
                                item.dataset
                                    .index
                            );


                        player.playVideoAt(
                            index
                        );

                    }
                );
            }
        );
}


function updateQueueHighlight() {

    if (!queueList) {
        return;
    }


    queueList
        .querySelectorAll(
            ".queue-item"
        )
        .forEach(
            item => {

                const index =
                    Number(
                        item.dataset.index
                    );


                item.classList.toggle(
                    "active",
                    index ===
                        currentIndex
                );
            }
        );
}


/* =========================================================
   SHUFFLE
   ========================================================= */

function toggleShuffle() {

    shuffleEnabled =
        !shuffleEnabled;


    if (shuffleBtn) {

        shuffleBtn.style.opacity =
            shuffleEnabled
                ? "1"
                : ".55";
    }
}


/* =========================================================
   REPEAT
   ========================================================= */

function toggleRepeat() {

    repeatEnabled =
        !repeatEnabled;


    if (repeatBtn) {

        repeatBtn.style.opacity =
            repeatEnabled
                ? "1"
                : ".55";
    }
}


/* =========================================================
   FAVORITE
   ========================================================= */

function toggleFavorite() {

    liked =
        !liked;


    if (!likeBtn) {
        return;
    }


    likeBtn.textContent =
        liked
            ? "♥"
            : "♡";
}


/* =========================================================
   QUEUE PANEL
   ========================================================= */

function openQueue() {

    const panel =
        document.querySelector(
            ".queue-panel"
        );


    if (panel) {

        panel.classList.add(
            "open"
        );
    }
}


function closeQueue() {

    const panel =
        document.querySelector(
            ".queue-panel"
        );


    if (panel) {

        panel.classList.remove(
            "open"
        );
    }
}


/* =========================================================
   CLOCK
   ========================================================= */

function updateClock() {

    if (!clockEl) {
        return;
    }


    const now =
        new Date();


    clockEl.textContent =
        now.toLocaleTimeString(
            "en-IN",
            {
                hour: "numeric",
                minute: "2-digit"
            }
        );
}


updateClock();

setInterval(
    updateClock,
    30000
);


/* =========================================================
   DRIVE / MOOD
   ========================================================= */

function updateDriveMood() {

    const hour =
        new Date().getHours();


    let moodText;
    let driveText;


    if (
        hour >= 19 ||
        hour < 5
    ) {

        moodText =
            "Night drive";

        driveText =
            "Headlights, highways & late-night songs";

    } else if (
        hour >= 16
    ) {

        moodText =
            "Golden hour";

        driveText =
            "Rolling into the evening";

    } else if (
        hour >= 11
    ) {

        moodText =
            "Day cruise";

        driveText =
            "Your road, your soundtrack";

    } else {

        moodText =
            "Morning run";

        driveText =
            "Fresh roads, fresh songs";
    }


    if (moodEl) {

        moodEl.textContent =
            moodText
                .toUpperCase();
    }


    if (mood2El) {

        mood2El.textContent =
            moodText;
    }


    if (driveTextEl) {

        driveTextEl.textContent =
            driveText;
    }
}


updateDriveMood();

setInterval(
    updateDriveMood,
    60000
);


/* =========================================================
   THEME
   ========================================================= */

function toggleTheme() {

    if (!app) {
        return;
    }


    app.classList.toggle(
        "night"
    );
}


if (themeBtn) {

    themeBtn.addEventListener(
        "click",
        toggleTheme
    );
}


/* =========================================================
   EVENT LISTENERS
   ========================================================= */

if (playBtn) {

    playBtn.addEventListener(
        "click",
        togglePlay
    );
}


if (prevBtn) {

    prevBtn.addEventListener(
        "click",
        previousTrack
    );
}


if (nextBtn) {

    nextBtn.addEventListener(
        "click",
        nextTrack
    );
}


if (progressEl) {

    progressEl.addEventListener(
        "input",
        seekTrack
    );
}


if (shuffleBtn) {

    shuffleBtn.addEventListener(
        "click",
        toggleShuffle
    );
}


if (repeatBtn) {

    repeatBtn.addEventListener(
        "click",
        toggleRepeat
    );
}


if (likeBtn) {

    likeBtn.addEventListener(
        "click",
        toggleFavorite
    );
}


if (queueBtn) {

    queueBtn.addEventListener(
        "click",
        openQueue
    );
}


if (closeQueueBtn) {

    closeQueueBtn.addEventListener(
        "click",
        closeQueue
    );
}


/* =========================================================
   KEYBOARD
   ========================================================= */

document.addEventListener(
    "keydown",
    event => {

        if (
            event.target.tagName ===
            "INPUT"
        ) {
            return;
        }


        if (
            event.code ===
            "Space"
        ) {

            event.preventDefault();

            togglePlay();
        }


        if (
            event.code ===
            "ArrowRight"
        ) {

            nextTrack();
        }


        if (
            event.code ===
            "ArrowLeft"
        ) {

            previousTrack();
        }
    }
);


/* =========================================================
   PROGRESS TIMER
   ========================================================= */

setInterval(
    updateProgress,
    500
);


/* =========================================================
   START SAFAR FM
   ========================================================= */

loadYouTubeAPI();