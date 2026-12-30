
const songs = [
  {
    file: "1 spirit & Theophilus Sunday chant song.mp3",
    title: "Spirit Chant",
    artist: "Theophilus Sunday"
  },
  {
    file: "Joe Mettle. song.mp3",
    title: "My Favourite Song",
    artist: "Joe Mettle"
  },
  {
    file: "MIDNIGHT CREW...JGWE 1 song.mp3",
    title: "Midnight Crew",
    artist: "Midnight Crew"
  },
  {
    file: "Minister GUC - Obinigwe song.mp3",
    title: "Obinigwe",
    artist: "Minister GUC"
  },
  {
    file: "Moses Bliss - Too Faithful song.mp3",
    title: "Too Faithful",
    artist: "Moses Bliss"
  }
];

const audio = document.getElementById("audio");
const playButton = document.querySelector(".play");
const songTitle = document.getElementById("song-title");
const artistName = document.getElementById("artist-name");
const songList = document.getElementById("song-list");
const favoritesList = document.getElementById("favorites-list");
const progressBar = document.getElementById("progress-bar");
const currentTimeText = document.getElementById("current-time");
const durationText = document.getElementById("duration");
const playStatus = document.getElementById("play-status");
const shuffleButton = document.getElementById("shuffle-button");
const repeatButton = document.getElementById("repeat-button");
const searchInput = document.getElementById("search-songs");
const volumeControl = document.getElementById("volume-control");
const volumeValue = document.getElementById("volume-value");
const playlistCount = document.getElementById("playlist-count");

let currentSong = 0;
let currentOnlineTrack = null;
let isShuffle = false;
let isRepeat = false;
let isSeeking = false;
let favorites = loadFavorites();

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // Playback still works if storage is unavailable.
  }
}

function loadFavorites() {
  try {
    const saved = readStorage("mmpFavorites");
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed)
      ? parsed.filter(index =>
          Number.isInteger(index) &&
          index >= 0 &&
          index < songs.length
        )
      : [];
  } catch (error) {
    return [];
  }
}

function saveFavorites() {
  writeStorage("mmpFavorites", JSON.stringify(favorites));
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return minutes + ":" +
    String(remainingSeconds).padStart(2, "0");
}

function updatePlayButton() {
  const playing = !audio.paused;

  playButton.textContent = playing ? "Ⅱ" : "▶";
  playButton.setAttribute(
    "aria-label",
    playing ? "Pause song" : "Play song"
  );
}

function updateSongDisplay() {
  if (currentOnlineTrack) {
    songTitle.textContent =
      currentOnlineTrack.title || "Unknown song";

    artistName.textContent =
      currentOnlineTrack.artist || "Unknown artist";

    return;
  }

  songTitle.textContent = songs[currentSong].title;
  artistName.textContent = songs[currentSong].artist;
  renderSongList();
}

function renderSongList() {
  songList.replaceChildren();

  const searchTerm = searchInput.value.trim().toLowerCase();
let visibleSongs = 0;
  
songs.forEach((song, index) => {
  if (
    !song.title.toLowerCase().includes(searchTerm) &&
    !song.artist.toLowerCase().includes(searchTerm)
  ) return;
  visibleSongs++;
    const row = document.createElement("div");
    row.className = "song-row";

    const selectButton = document.createElement("button");
    selectButton.className = "song-select";

    if (index === currentSong) {
      selectButton.classList.add("selected");
    }

    const title = document.createElement("strong");
    title.textContent =
      (index === currentSong && !audio.paused ? "♫ " : "") +
      song.title;

    const artist = document.createElement("span");
    artist.textContent = song.artist;

    selectButton.append(title, artist);
    selectButton.setAttribute(
      "aria-label",
      "Play " + song.title
    );

    selectButton.addEventListener("click", function () {
      playSong(index);
    });

    const favoriteButton = document.createElement("button");
    favoriteButton.className = "favorite-button";

    const isFavorite = favorites.includes(index);
    favoriteButton.textContent = isFavorite ? "♥" : "♡";
    favoriteButton.classList.toggle("is-favorite", isFavorite);
    favoriteButton.setAttribute(
      "aria-label",
      isFavorite
        ? "Remove " + song.title + " from favorites"
        : "Add " + song.title + " to favorites"
    );

    favoriteButton.addEventListener("click", function () {
      toggleFavorite(index);
    });

    row.append(selectButton, favoriteButton);
    songList.appendChild(row);
  });
  playlistCount.textContent =
    visibleSongs + (visibleSongs === 1 ? " song" : " songs");
  if (visibleSongs === 0) {
  const message = document.createElement("p");
  message.className = "section-description";
  message.textContent = "No songs found. Try another search.";
  songList.appendChild(message);
  }
}

function renderFavorites() {
  favoritesList.replaceChildren();

  if (favorites.length === 0) {
    const message = document.createElement("p");
    message.className = "section-description";
    message.textContent =
      "Your favorite songs will appear here.";
    favoritesList.appendChild(message);
    return;
  }

  favorites.forEach(index => {
    const song = songs[index];
    if (!song) return;

    const row = document.createElement("div");
    row.className = "song-row";

    const selectButton = document.createElement("button");
    selectButton.className = "song-select";

    const title = document.createElement("strong");
    title.textContent = song.title;

    const artist = document.createElement("span");
    artist.textContent = song.artist;

    selectButton.append(title, artist);
    selectButton.addEventListener("click", function () {
      playSong(index);
    });

    const removeButton = document.createElement("button");
    removeButton.className = "favorite-button is-favorite";
    removeButton.textContent = "♥";
    removeButton.setAttribute(
      "aria-label",
      "Remove " + song.title + " from favorites"
    );

    removeButton.addEventListener("click", function () {
      toggleFavorite(index);
    });

    row.append(selectButton, removeButton);
    favoritesList.appendChild(row);
  });
}

function toggleFavorite(index) {
  if (favorites.includes(index)) {
    favorites = favorites.filter(item => item !== index);
    playStatus.textContent = "Removed from favorites";
  } else {
    favorites.push(index);
    playStatus.textContent = "Added to favorites";
  }

  saveFavorites();
  renderSongList();
  renderFavorites();
}

function playSong(index) {
  if (index < 0 || index >= songs.length) return;

  currentSong = index;
  currentOnlineTrack = null;
  writeStorage("mmpLastSong", String(currentSong));

  audio.src = songs[currentSong].file;
  audio.load();

  updateSongDisplay();
  progressBar.value = 0;
  currentTimeText.textContent = "0:00";
  durationText.textContent = "0:00";
  playStatus.textContent = "Loading song...";

  const playRequest = audio.play();

  if (playRequest && typeof playRequest.catch === "function") {
    playRequest.catch(function () {
      updatePlayButton();
      playStatus.textContent =
        "Could not play this song. Check the MP3 filename and folder.";
    });
  }
}

function togglePlay() {
  if (audio.paused) {
    if (!audio.src) {
      playSong(currentSong);
      return;
    }

    const playRequest = audio.play();

    if (playRequest && typeof playRequest.catch === "function") {
      playRequest.catch(function () {
        playStatus.textContent =
          "Could not play this song. Check the MP3 file.";
      });
    }
  } else {
    audio.pause();
  }
}

function changeSong(direction) {
  const nextIndex =
    (currentSong + direction + songs.length) % songs.length;

  playSong(nextIndex);
}

playButton.addEventListener("click", togglePlay);

document.getElementById("previous-button")
  .addEventListener("click", function () {
    changeSong(-1);
  });

document.getElementById("next-button")
  .addEventListener("click", function () {
    if (isShuffle && songs.length > 1) {
      playRandomSong();
    } else {
      changeSong(1);
    }
  });

function playRandomSong() {
  if (songs.length < 2) {
    playSong(currentSong);
    return;
  }

  let nextIndex = currentSong;

  while (nextIndex === currentSong) {
    nextIndex = Math.floor(Math.random() * songs.length);
  }

  playSong(nextIndex);
}

shuffleButton.addEventListener("click", function () {
  isShuffle = !isShuffle;
  shuffleButton.classList.toggle("active", isShuffle);
  playStatus.textContent = isShuffle
    ? "Shuffle is on"
    : "Shuffle is off";
});

repeatButton.addEventListener("click", function () {
  isRepeat = !isRepeat;
  repeatButton.classList.toggle("active", isRepeat);
  playStatus.textContent = isRepeat
    ? "Repeat current song is on"
    : "Repeat is off";
});

audio.addEventListener("play", function () {
  updatePlayButton();
  updateSongDisplay();
  playStatus.textContent = "Now playing";
});

audio.addEventListener("pause", function () {
  updatePlayButton();
  renderSongList();
});

audio.addEventListener("loadedmetadata", function () {
  durationText.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", function () {
  if (!isSeeking && Number.isFinite(audio.duration) &&
      audio.duration > 0) {
    progressBar.value =
      (audio.currentTime / audio.duration) * 100;
  }

  currentTimeText.textContent = formatTime(audio.currentTime);
});

progressBar.addEventListener("input", function () {
  isSeeking = true;
});

progressBar.addEventListener("change", function () {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    audio.currentTime =
      (Number(progressBar.value) / 100) * audio.duration;
  }

  isSeeking = false;
});


audio.addEventListener("ended", function () {
  // Read the selected playback setting
  const mode = playbackMode.value;

  // Stop after the current song
  if (mode === "stop") {
    audio.pause();
    audio.currentTime = 0;
    playStatus.textContent = "Playback stopped.";
    updatePlayButton();
    return;
  }

  // Repeat the current song
  if (mode === "repeat-song" || isRepeat) {
    audio.currentTime = 0;

    const playRequest = audio.play();

    if (playRequest && typeof playRequest.catch === "function") {
      playRequest.catch(function () {
        playStatus.textContent = "Tap play to continue.";
      });
    }

    return;
  }

  // Continue with shuffle or the next song
if (currentOnlineTrack) {
  playStatus.textContent = "Online song finished.";
  updatePlayButton();
  return;
}

if (isShuffle) {
  playRandomSong();
} else {
  changeSong(1);
}
});


audio.addEventListener("error", function () {
  playStatus.textContent =
    "Song could not load. Check that the MP3 is in the project folder.";
  updatePlayButton();
});

// Restore the last selected song when storage is available.
const savedSong = Number(readStorage("mmpLastSong"));

if (
  readStorage("mmpLastSong") !== null &&
  Number.isInteger(savedSong) &&
  savedSong >= 0 &&
  savedSong < songs.length
) {
  currentSong = savedSong;
}

// Prepare the first/current song without playing it automatically.
audio.src = songs[currentSong].file;
updateSongDisplay();
renderFavorites();
updatePlayButton();

// Offline support may be unavailable in some local-file APKs.
// This does not stop normal music playback.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker
      .register("./service-worker.js")
      .catch(function (error) {
        console.log("Offline worker unavailable:", error);
      });
  });
}
// Search songs by title or artist
searchInput.addEventListener("input", function () {
  renderSongList();
});

// Volume control
audio.volume = Number(volumeControl.value) / 100;

volumeControl.addEventListener("input", function () {
  audio.volume = Number(volumeControl.value) / 100;
  volumeValue.textContent = volumeControl.value + "%";
});

/* Show or hide the password */
const showPassword = document.getElementById("show-password");
const loginPassword = document.getElementById("login-password");

showPassword.addEventListener("change", function () {
  loginPassword.type = showPassword.checked
    ? "text"
    : "password";
});

// Login screen elements
const loginScreen = document.getElementById("login-screen");
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const loginEmail = document.getElementById("login-email");

/* Registration screen elements */
const registerScreen = document.getElementById("register-screen");
const registerForm = document.getElementById("register-form");
const createAccountButton =
  document.getElementById("create-account-button");
const registerFullName =
  document.getElementById("register-full-name");
const registerEmail = document.getElementById("register-email");
const registerPassword = document.getElementById("register-password");
const confirmPassword = document.getElementById("confirm-password");
const registerMessage = document.getElementById("register-message");

const backToLoginButton = document.getElementById("back-to-login");

/* Open registration screen */
createAccountButton.addEventListener("click", function () {
  loginScreen.style.display = "none";
  registerScreen.style.display = "flex";
  registerMessage.textContent = "";
});

/* Return to sign-in screen */
backToLoginButton.addEventListener("click", function () {
  registerScreen.style.display = "none";
  loginScreen.style.display = "flex";
  registerForm.reset();
  registerMessage.textContent = "";
});

// Sign out and return to the sign-in screen
const logoutButton = document.getElementById("logout-button");
const profileLogoutButton =
  document.getElementById("profile-logout-button");

async function logoutUser() {
  try {
    await window.firebaseAuth.signOut(
      window.firebaseAuth.auth
    );

    document.querySelector(".app").style.display = "none";

    loginScreen.style.display = "flex";
    registerScreen.style.display = "none";

    loginForm.reset();
    loginMessage.textContent = "";
    profileMenu.hidden = true;

  } catch (error) {
    loginMessage.textContent =
      "Sign-out failed: " + error.message;
  }
}

logoutButton.addEventListener("click", logoutUser);
profileLogoutButton.addEventListener("click", logoutUser);

/* Profile menu */
const profileButton = document.getElementById("profile-button");
const profileMenu = document.getElementById("profile-menu");
const profileEmail = document.getElementById("profile-email");
const settingsButton = document.getElementById("settings-button");

profileButton.addEventListener("click", function () {
  profileMenu.hidden = !profileMenu.hidden;
  });
  

/* Firebase account creation */

registerForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = registerEmail.value.trim();
  const fullName = registerFullName.value.trim();
  const password = registerPassword.value;
  const confirmation = confirmPassword.value;

  if (password !== confirmation) {
    registerMessage.textContent = "Passwords do not match.";
    return;
  }

  if (password.length < 6) {
    registerMessage.textContent =
      "Password must contain at least 6 characters.";
    return;
  }

  if (!window.firebaseAuth) {
    registerMessage.textContent =
      "Firebase is not ready. Refresh and try again.";
    return;
  }

  registerMessage.textContent = "Creating your account...";

  try {
    const result =
      await window.firebaseAuth.createUserWithEmailAndPassword(
        window.firebaseAuth.auth,
        email,
        password
      );

    profileEmail.textContent = result.user.email || email;
    
    document.getElementById("profile-name").textContent =
  result.user.displayName || fullName;

    registerMessage.textContent = "Account created successfully!";

    registerScreen.style.display = "none";
    loginScreen.style.display = "none";

    document.querySelector(".app").style.display = "block";
    
    registerForm.reset();

  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
      registerMessage.textContent =
        "This email already has an account. Please sign in.";
    } else if (error.code === "auth/invalid-email") {
      registerMessage.textContent = "Enter a valid email address.";
    } else if (error.code === "auth/weak-password") {
      registerMessage.textContent =
        "Choose a stronger password.";
    } else if (error.code === "auth/network-request-failed") {
      registerMessage.textContent =
        "Check your internet connection.";
    } else {
      registerMessage.textContent =
        "Account creation failed: " + error.message;
    }
  }
});

/* Firebase email and password sign-in */
loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = loginEmail.value.trim();
  const password = loginPassword.value;

  if (!window.firebaseAuth) {
    loginMessage.textContent =
      "Firebase is not ready. Refresh and try again.";
    return;
  }

  loginMessage.textContent = "Signing in...";

  try {
    const result =
      await window.firebaseAuth.signInWithEmailAndPassword(
        window.firebaseAuth.auth,
        email,
        password
      )
    
    
    profileEmail.textContent = result.user.email || email;
    loginMessage.textContent = "Sign-in successful!";
    loginScreen.style.display = "none";

  } catch (error) {
    if (
      error.code === "auth/invalid-credential" ||
      error.code === "auth/wrong-password" ||
      error.code === "auth/user-not-found"
    ) {
      loginMessage.textContent = "Incorrect email or password.";
    } else if (error.code === "auth/invalid-email") {
      loginMessage.textContent = "Enter a valid email address.";
    } else if (error.code === "auth/network-request-failed") {
      loginMessage.textContent = "Check your internet connection.";
    } else {
      loginMessage.textContent =
        "Sign-in failed: " + error.message;
    }
  }
});

/* Forgot Password */
const forgotPasswordButton =
  document.getElementById("forgot-password-button");

forgotPasswordButton.addEventListener("click", async function () {
  const email = loginEmail.value.trim();

  if (!email) {
    loginMessage.textContent =
      "Please enter your email address first.";
    loginEmail.focus();
    return;
  }

  loginMessage.textContent = "Sending password reset email...";

  try {
    await window.firebaseAuth.sendPasswordResetEmail(
      window.firebaseAuth.auth,
      email
    );

    loginMessage.textContent =
      "Password reset email sent. Please check your inbox.";

  } catch (error) {
    if (error.code === "auth/invalid-email") {
      loginMessage.textContent = "Enter a valid email address.";
    } else if (error.code === "auth/user-not-found") {
      loginMessage.textContent =
        "No account was found with that email address.";
    } else if (error.code === "auth/too-many-requests") {
      loginMessage.textContent =
        "Too many attempts. Please try again later.";
    } else {
      loginMessage.textContent =
        "Unable to send reset email: " + error.message;
    }
  }
});

/* Google Sign-In */
const googleSignInButton =
  document.getElementById("google-signin-button");

googleSignInButton.addEventListener("click", async function () {
  if (!window.firebaseAuth) {
    loginMessage.textContent =
      "Firebase is not ready. Refresh and try again.";
    return;
  }

  loginMessage.textContent = "Connecting to Google...";

  try {
    const provider =
      new window.firebaseAuth.GoogleAuthProvider();

    const result =
      await window.firebaseAuth.signInWithPopup(
        window.firebaseAuth.auth,
        provider
      );

    profileEmail.textContent =
      result.user.email || "Music Lover";
    
     document.getElementById("profile-name").textContent =
  result.user.displayName || "Music Lover";

document.getElementById("profile-page-email").textContent =
  result.user.email || "";

    loginMessage.textContent = "Google sign-in successful!";

  } catch (error) {
    if (error.code === "auth/popup-closed-by-user") {
      loginMessage.textContent =
        "Google sign-in was cancelled.";
    } else {
      loginMessage.textContent =
        "Google sign-in failed: " + error.message;
    }
  }
});


/* Close the menu when Settings is tapped */
const settingsPanel = document.getElementById("settings-panel");
const closeSettings = document.getElementById("close-settings");

settingsButton.addEventListener("click", function () {
  profileMenu.hidden = true;
  settingsPanel.hidden = false;
});

closeSettings.addEventListener("click", function () {
  settingsPanel.hidden = true;
});

/* Close the menu after signing out */
logoutButton.addEventListener("click", function () {
  profileMenu.hidden = true;
});

/* Settings: theme and volume */
const themeSelect = document.getElementById("theme-select");
const settingsVolume = document.getElementById("settings-volume");
const settingsVolumeValue =
  document.getElementById("settings-volume-value");

/* Apply and remember the selected theme */
function applyTheme(theme) {
  document.body.classList.toggle("light-theme", theme === "light");
  themeSelect.value = theme;

  try {
    localStorage.setItem("music-player-theme", theme);
  } catch (error) {
    // Theme still works for this session if saving is unavailable.
  }
}

let savedTheme = "dark";

try {
  savedTheme = localStorage.getItem("music-player-theme") || "dark";
} catch (error) {
  savedTheme = "dark";
}

applyTheme(savedTheme);

themeSelect.addEventListener("change", function () {
  applyTheme(themeSelect.value);
});

/* Keep the Settings volume and player volume synchronized */
settingsVolume.value = volumeControl.value;
settingsVolumeValue.textContent = volumeControl.value + "%";

settingsVolume.addEventListener("input", function () {
  const level = Number(settingsVolume.value);

  audio.volume = level / 100;
  volumeControl.value = level;
  volumeValue.textContent = level + "%";
  settingsVolumeValue.textContent = level + "%";
});

/* Choose and display a profile picture */
const profilePictureInput =
  document.getElementById("profile-picture-input");
const profilePicture =
  document.getElementById("profile-picture");
const profileAvatar =
  document.getElementById("profile-avatar");

profilePictureInput.addEventListener("change", function () {
  const file = profilePictureInput.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please choose an image.");
    return;
  }

  const reader = new FileReader();

  reader.onload = function () {
    profilePicture.src = reader.result;
    profilePicture.hidden = false;
    profileAvatar.style.display = "none";

    try {
      localStorage.setItem("music-player-profile-picture", reader.result);
    } catch (error) {
      alert("The picture is too large to save. Try a smaller image.");
    }
  };

  reader.readAsDataURL(file);
});

/* Restore the saved picture */
try {
  const savedPicture =
    localStorage.getItem("music-player-profile-picture");

  if (savedPicture) {
    profilePicture.src = savedPicture;
    profilePicture.hidden = false;
    profileAvatar.style.display = "none";
  }
} catch (error) {
  // The default avatar remains available.
}

/* Sleep timer */
const sleepTimerSelect =
  document.getElementById("sleep-timer-select");
const sleepTimerStatus =
  document.getElementById("sleep-timer-status");
const cancelSleepTimer =
  document.getElementById("cancel-sleep-timer");

let sleepTimerId = null;
let sleepTimerEnd = null;

function cancelSleepTimerNow() {
  if (sleepTimerId !== null) {
    clearTimeout(sleepTimerId);
  }

  sleepTimerId = null;
  sleepTimerEnd = null;
  sleepTimerSelect.value = "0";
  sleepTimerStatus.textContent = "Sleep timer is off.";
}

sleepTimerSelect.addEventListener("change", function () {
  if (sleepTimerId !== null) {
    clearTimeout(sleepTimerId);
  }

  const minutes = Number(sleepTimerSelect.value);

  if (minutes === 0) {
    cancelSleepTimerNow();
    return;
  }

  sleepTimerEnd = Date.now() + minutes * 60 * 1000;

  sleepTimerId = setTimeout(function () {
    audio.pause();
    audio.currentTime = 0;
    cancelSleepTimerNow();
    sleepTimerStatus.textContent = "Timer finished. Music stopped.";
  }, minutes * 60 * 1000);

  sleepTimerStatus.textContent =
    "Music will stop in " + minutes + " minutes.";
});

cancelSleepTimer.addEventListener("click", function () {
  cancelSleepTimerNow();
});
const playbackMode = document.getElementById("playback-mode");
  

// Add music files selected from phone storage
const addLocalMusicButton =
  document.getElementById("add-local-music");
const localMusicFiles =
  document.getElementById("local-music-files");
const localMusicMessage =
  document.getElementById("local-music-message");

addLocalMusicButton.addEventListener("click", function () {
  localMusicFiles.click();
});

localMusicFiles.addEventListener("change", function () {
  const files = Array.from(localMusicFiles.files || [])
    .filter(file => file.type.startsWith("audio/"));

  if (files.length === 0) {
    localMusicMessage.textContent =
      "No audio files selected. Please try again.";
    return;
  }

  const firstNewIndex = songs.length;

  files.forEach(function (file) {
    songs.push({
      file: URL.createObjectURL(file),
      title: file.name.replace(/\.[^/.]+$/, ""),
      artist: "From your phone"
    });
  });

  renderSongList();

  localMusicMessage.textContent =
    files.length + (files.length === 1
      ? " song added."
      : " songs added.");

  playSong(firstNewIndex);
  localMusicFiles.value = "";
});

// Bottom Navigation
const homeTab = document.getElementById("home-tab");
const searchTab = document.getElementById("search-tab");
const libraryTab = document.getElementById("library-tab");
const profileTab = document.getElementById("profile-tab");

const homePage = document.getElementById("home-page");
const searchPage = document.getElementById("search-page");
const libraryPage = document.getElementById("library-page");
const profilePage = document.getElementById("profile-page");

function showPage(page, activeTab) {
  homePage.hidden = true;
  searchPage.hidden = true;
  libraryPage.hidden = true;
  profilePage.hidden = true;

  page.hidden = false;

  document.querySelectorAll(".nav-item").forEach(function (tab) {
    tab.classList.remove("active");
  });

  activeTab.classList.add("active");
}

homeTab.addEventListener("click", function () {
  showPage(homePage, homeTab);
});

searchTab.addEventListener("click", function () {
  showPage(searchPage, searchTab);
});

libraryTab.addEventListener("click", function () {
  showPage(libraryPage, libraryTab);
});

profileTab.addEventListener("click", function () {
  showPage(profilePage, profileTab);
});

// Automatically check the user's login status
window.firebaseAuth.onAuthStateChanged(
  window.firebaseAuth.auth,
  function (user) {

    if (user) {
      console.log("USER IS SIGNED IN:", user.email);
      
      // User is signed in
      document.querySelector(".app").style.display = "block";

      loginScreen.style.display = "none";
      registerScreen.style.display = "none";

      profileEmail.textContent = user.email || "Music Lover";
      
      document.getElementById("profile-name").textContent =
  user.displayName || "Music Lover";

document.getElementById("profile-page-email").textContent =
  user.email || "";

      // Open Home page
      showPage(homePage, homeTab);

    } else {
      // User is signed out
      document.querySelector(".app").style.display = "none";

      loginScreen.style.display = "flex";
      registerScreen.style.display = "none";
    }

  }
);


// Audius Online Music Search

onlineSearchButton.addEventListener("click", async function () {
  const query = onlineMusicSearch.value.trim();

  if (!query) {
    onlineMusicResults.textContent =
      "Please enter a song or artist name.";
    return;
  }

  onlineMusicResults.textContent = "Searching online music...";

  try {
    const response = await fetch(
      "https://api.audius.co/v1/tracks/search?query=" +
      encodeURIComponent(query) +
      "&limit=10"
    );

    if (!response.ok) {
      throw new Error("Could not connect to Audius.");
    }

    const result = await response.json();

    onlineMusicResults.innerHTML = "";

    if (!result.data || result.data.length === 0) {
      onlineMusicResults.textContent =
        "No songs found. Try another search.";
      return;
    }

    result.data.forEach(function (track) {
      const songItem = document.createElement("div");
      songItem.className = "online-song-item";

      const sourceLabel = document.createElement("span");
sourceLabel.className = "online-source-label";
sourceLabel.textContent = "AUDIUS";
      
       songItem.appendChild(sourceLabel);
      
      const title = document.createElement("h3");
      title.textContent = track.title || "Unknown song";

      const artist = document.createElement("p");
      artist.textContent =
        track.user?.name || "Unknown artist";
      
const artwork = document.createElement("img");

artwork.className = "online-song-art";
artwork.src =
  track.artwork?.["480x480"] ||
  track.artwork?.["150x150"] ||
  "";

artwork.alt = track.title || "Song artwork";

artwork.onerror = function () {
  artwork.style.display = "none";
};


      
const playButton = document.createElement("button");
playButton.textContent = "▶ Play";

playButton.addEventListener("click", function () {
  currentOnlineTrack = {
    title: track.title,
    artist: track.user?.name || "Unknown artist"
  };

  audio.src =
    "https://api.audius.co/v1/tracks/" +
    track.id +
    "/stream?app_name=MyMusicPlayer";

  audio.load();

  updateSongDisplay();

  progressBar.value = 0;
  currentTimeText.textContent = "0:00";
  durationText.textContent = "0:00";
  playStatus.textContent = "Loading online song...";

  audio.play().catch(function () {
    playStatus.textContent =
      "Unable to play this online song. Try another one.";
  });
});

songItem.appendChild(sourceLabel);
songItem.appendChild(artwork);
songItem.appendChild(title);
songItem.appendChild(artist);
songItem.appendChild(playButton);

onlineMusicResults.appendChild(songItem);

    });

  } catch (error) {
    onlineMusicResults.textContent =
      "Online search failed. Check your internet connection.";
  }
});


// Jamendo API connection
const JAMENDO_CLIENT_ID = "c78ea194";

// Jamendo Music Search

const jamendoSearchInput =
  document.getElementById("jamendo-music-search");

const jamendoSearchButton =
  document.getElementById("jamendo-search-button");

const jamendoResults =
  document.getElementById("jamendo-music-results");

jamendoSearchButton.addEventListener("click", async function () {
  const query = jamendoSearchInput.value.trim();

  if (!query) {
    jamendoResults.textContent =
      "Please enter a song or artist name.";
    return;
  }

  jamendoResults.textContent = "Searching Jamendo...";

  try {
    const params = new URLSearchParams({
      client_id: JAMENDO_CLIENT_ID,
      format: "json",
      limit: "10",
      search: query,
      type: "single albumtrack",
      audioformat: "mp32",
      imagesize: "200"
    });

    const response = await fetch(
      "https://api.jamendo.com/v3.0/tracks/?" +
      params.toString()
    );

    if (!response.ok) {
      throw new Error("Jamendo connection failed.");
    }

    const result = await response.json();

    jamendoResults.innerHTML = "";

    if (!result.results || result.results.length === 0) {
      jamendoResults.textContent =
        "No songs found. Try another search.";
      return;
    }

    result.results.forEach(function (track) {
      const songItem = document.createElement("div");
      songItem.className = "online-song-item";

      const artwork = document.createElement("img");
      artwork.className = "online-song-art";
      artwork.src = track.image || "";
      artwork.alt = track.name || "Song artwork";

      artwork.onerror = function () {
        artwork.style.display = "none";
      };

      const title = document.createElement("h3");
      title.textContent = track.name || "Unknown song";

      const artist = document.createElement("p");
      artist.textContent =
        track.artist_name || "Unknown artist";

      const playButton = document.createElement("button");
      playButton.textContent = "▶ Play";

      playButton.addEventListener("click", function () {
        if (!track.audio) {
          playStatus.textContent =
            "This track has no available stream.";
          return;
        }

        currentOnlineTrack = {
          title: track.name,
          artist: track.artist_name || "Unknown artist"
        };

        audio.src = track.audio;
        audio.load();

        updateSongDisplay();

        progressBar.value = 0;
        currentTimeText.textContent = "0:00";
        durationText.textContent = "0:00";
        playStatus.textContent = "Loading Jamendo song...";

        audio.play().catch(function () {
          playStatus.textContent =
            "Unable to play this Jamendo song.";
        });
      });

      songItem.appendChild(artwork);
      songItem.appendChild(title);
      songItem.appendChild(artist);
      songItem.appendChild(playButton);

      jamendoResults.appendChild(songItem);
    });

  } catch (error) {
    jamendoResults.textContent =
      "Jamendo search failed. Check your internet connection and Client ID.";
  }
});

