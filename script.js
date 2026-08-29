// ============================================================
// NEPZONE
// REAL USERS + REAL SUPABASE CHAT
// TEXT + IMAGES + FILES + EMOJIS
// COMPLETE REPLACEMENT script.js
// ============================================================


// ============================================================
// SUPABASE
// ============================================================

const SUPABASE_URL =
    "https://rkkeyesbqqcichkdulzz.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_f3BCR3u1CYZQ5b4pobdf_A_orKTgVUn";

const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );


// ============================================================
// STORAGE
// ============================================================

const STORAGE_BUCKET = "chat-files";


// Maximum upload size: 25 MB
const MAX_FILE_SIZE =
    25 * 1024 * 1024;


// ============================================================
// APP STATE
// ============================================================

let currentUser = null;

let currentChannel = "general";

let currentChannelId = null;

let realtimeMessageChannel = null;

let realtimePresenceChannel = null;

let appStartedForUser = null;

let isSwitchingChannel = false;

let selectedFile = null;

let emojiPickerOpen = false;


// ============================================================
// CHANNEL INFORMATION
// ============================================================

const channels = {

    general: {
        title: "general",
        description: "Welcome to NepZone 🇳🇵"
    },

    nepal: {
        title: "nepal",
        description: "Talk about Nepal 🇳🇵"
    },

    gaming: {
        title: "gaming",
        description: "Gaming discussions 🎮"
    },

    memes: {
        title: "memes",
        description: "Share your funniest memes 😂"
    },

    music: {
        title: "music",
        description: "Music, artists and playlists 🎵"
    }

};


// ============================================================
// DOM ELEMENTS
// ============================================================

let loginScreen;
let googleLogin;
let loginError;

let messageInput;
let sendBtn;
let messages;

let channelName;
let channelDescription;

let channelSearch;
let messageSearch;

let membersSidebar;
let membersToggle;
let membersList;
let offlineMembersList;

let mobileMenu;
let channelSidebar;

let profileModal;
let closeProfile;
let settingsBtn;


// ============================================================
// GET DOM ELEMENTS
// ============================================================

function getElements() {

    loginScreen =
        document.getElementById("loginScreen");

    googleLogin =
        document.getElementById("googleLogin");

    loginError =
        document.getElementById("loginError");

    messageInput =
        document.getElementById("messageInput");

    sendBtn =
        document.getElementById("sendBtn");

    messages =
        document.getElementById("messages");

    channelName =
        document.getElementById("channelName");

    channelDescription =
        document.getElementById("channelDescription");

    channelSearch =
        document.getElementById("channelSearch");

    messageSearch =
        document.getElementById("messageSearch");

    membersSidebar =
        document.getElementById("membersSidebar");

    membersToggle =
        document.getElementById("membersToggle");

    membersList =
        document.getElementById("membersList");

    offlineMembersList =
        document.getElementById("offlineMembersList");

    mobileMenu =
        document.getElementById("mobileMenu");

    channelSidebar =
        document.querySelector(".channel-sidebar");

    profileModal =
        document.getElementById("profileModal");

    closeProfile =
        document.getElementById("closeProfile");

    settingsBtn =
        document.getElementById("settingsBtn");
}


// ============================================================
// USER NAME
// ============================================================

function getUserName(user) {

    return (
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        user?.user_metadata?.user_name ||
        user?.email?.split("@")[0] ||
        "User"
    );
}


// ============================================================
// USER AVATAR
// ============================================================

function getUserAvatar(user) {

    return (
        user?.user_metadata?.avatar_url ||
        user?.user_metadata?.picture ||
        null
    );
}


// ============================================================
// INITIAL
// ============================================================

function getInitial(name) {

    if (!name) {
        return "U";
    }

    return name
        .charAt(0)
        .toUpperCase();
}


// ============================================================
// SHOW LOGIN
// ============================================================

function showLogin() {

    if (!loginScreen) {
        return;
    }

    loginScreen.classList.remove("hidden");
}


// ============================================================
// HIDE LOGIN
// ============================================================

function hideLogin() {

    if (!loginScreen) {
        return;
    }

    loginScreen.classList.add("hidden");
}


// ============================================================
// UPDATE CURRENT USER PANEL
// ============================================================

function updateUserProfile(user) {

    if (!user) {
        return;
    }

    const name =
        getUserName(user);

    const avatarUrl =
        getUserAvatar(user);

    const nameElement =
        document.querySelector(
            ".user-info strong"
        );

    if (nameElement) {

        nameElement.textContent =
            name;
    }

    const statusElement =
        document.querySelector(
            ".user-info small"
        );

    if (statusElement) {

        statusElement.textContent =
            "Online";
    }

    const avatarElement =
        document.querySelector(
            ".user-info .avatar"
        );

    if (!avatarElement) {
        return;
    }

    avatarElement.innerHTML = "";

    if (avatarUrl) {

        const img =
            document.createElement("img");

        img.src =
            avatarUrl;

        img.alt = "";

        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        img.style.borderRadius = "11px";

        avatarElement.appendChild(img);

    } else {

        avatarElement.textContent =
            getInitial(name);
    }

    const status =
        document.createElement("span");

    status.className =
        "status-dot";

    avatarElement.appendChild(status);
}


// ============================================================
// GOOGLE LOGIN
// ============================================================

function setupGoogleLogin() {

    if (!googleLogin) {
        return;
    }

    googleLogin.addEventListener(
        "click",
        async () => {

            if (loginError) {
                loginError.textContent = "";
            }

            googleLogin.disabled = true;

            googleLogin.innerHTML =
                `<i class="fa-solid fa-spinner fa-spin"></i>
                 Connecting...`;

            const {
                error
            } =
                await supabaseClient.auth.signInWithOAuth({

                    provider: "google",

                    options: {

                        redirectTo: window.location.origin + "/NepZone/"

                });

            if (error) {

                console.error(
                    "Google login error:",
                    error
                );

                if (loginError) {

                    loginError.textContent =
                        error.message;
                }

                googleLogin.disabled =
                    false;

                googleLogin.innerHTML =
                    `<i class="fa-brands fa-google"></i>
                     Continue with Google`;
            }
        }
    );
}


// ============================================================
// ENSURE PROFILE
// ============================================================

async function ensureProfile() {

    if (!currentUser) {
        return;
    }

    const name =
        getUserName(currentUser);

    const avatar =
        getUserAvatar(currentUser);

    const {
        error
    } =
        await supabaseClient
            .from("profiles")
            .upsert(
                {
                    id:
                        currentUser.id,

                    username:
                        name,

                    full_name:
                        name,

                    avatar_url:
                        avatar
                },
                {
                    onConflict: "id"
                }
            );

    if (error) {

        console.error(
            "Profile error:",
            error
        );
    }
}


// ============================================================
// GET CHANNEL FROM DATABASE
// ============================================================

async function getChannel(
    channelNameValue
) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("channels")
            .select(
                "id, name, description"
            )
            .eq(
                "name",
                channelNameValue
            )
            .maybeSingle();

    if (error) {

        console.error(
            "Channel lookup error:",
            error
        );

        return null;
    }

    return data;
}


// ============================================================
// UPDATE CHANNEL UI
// ============================================================

function updateChannelUI(
    channel
) {

    if (!channel) {
        return;
    }

    if (channelName) {

        channelName.textContent =
            channel.title;
    }

    if (channelDescription) {

        channelDescription.textContent =
            channel.description;
    }

    if (messageInput) {

        messageInput.placeholder =
            `Message #${channel.title}`;
    }

    const welcomeTitle =
        document.querySelector(
            ".welcome h1"
        );

    if (welcomeTitle) {

        welcomeTitle.textContent =
            `Welcome to #${channel.title}!`;
    }

    const welcomeDescription =
        document.querySelector(
            ".welcome p"
        );

    if (welcomeDescription) {

        welcomeDescription.innerHTML =
            `This is the beginning of the <strong>#${channel.title}</strong> channel.`;
    }
}


// ============================================================
// LOAD CURRENT CHANNEL
// ============================================================

async function loadCurrentChannel() {

    const channel =
        await getChannel(
            currentChannel
        );

    if (!channel) {

        console.error(
            "Channel does not exist:",
            currentChannel
        );

        currentChannelId =
            null;

        return;
    }

    currentChannelId =
        channel.id;

    await loadMessages();
}


// ============================================================
// LOAD MESSAGES
// ============================================================

async function loadMessages() {

    if (
        !currentUser ||
        !currentChannelId ||
        !messages
    ) {
        return;
    }

    messages.innerHTML = "";

    const {
        data: messageData,
        error: messageError
    } =
        await supabaseClient
            .from("messages")
            .select(
                `
                id,
                content,
                created_at,
                user_id,
                channel_id,
                file_url,
                file_name,
                file_type,
                file_size
                `
            )
            .eq(
                "channel_id",
                currentChannelId
            )
            .order(
                "created_at",
                {
                    ascending: true
                }
            );

    if (messageError) {

        console.error(
            "Message loading error:",
            messageError
        );

        return;
    }

    if (
        !messageData ||
        messageData.length === 0
    ) {

        return;
    }

    const userIds =
        [
            ...new Set(
                messageData.map(
                    message =>
                        message.user_id
                )
            )
        ];

    let profilesData = [];

    if (userIds.length > 0) {

        const {
            data,
            error
        } =
            await supabaseClient
                .from("profiles")
                .select(
                    "id, username, full_name, avatar_url"
                )
                .in(
                    "id",
                    userIds
                );

        if (error) {

            console.error(
                "Profile loading error:",
                error
            );

        } else {

            profilesData =
                data || [];
        }
    }

    messageData.forEach(
        message => {

            const profile =
                profilesData.find(
                    profile =>
                        profile.id ===
                        message.user_id
                ) || null;

            renderMessage({

                ...message,

                profiles:
                    profile
            });
        }
    );

    scrollChatToBottom();
}


// ============================================================
// RENDER MESSAGE
// ============================================================

function renderMessage(
    message
) {

    if (!messages || !message) {
        return;
    }

    const existing =
        messages.querySelector(
            `[data-message-id="${message.id}"]`
        );

    if (existing) {
        return;
    }

    const article =
        document.createElement("article");

    article.className =
        "message";

    article.dataset.messageId =
        message.id;

    const profile =
        message.profiles || {};

    const username =
        profile.full_name ||
        profile.username ||
        "User";

    const avatarUrl =
        profile.avatar_url ||
        null;


    // ========================================================
    // AVATAR
    // ========================================================

    const avatar =
        document.createElement("div");

    avatar.className =
        "avatar purple";

    if (avatarUrl) {

        const img =
            document.createElement("img");

        img.src =
            avatarUrl;

        img.alt = "";

        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        img.style.borderRadius = "11px";

        avatar.appendChild(img);

    } else {

        avatar.textContent =
            getInitial(username);
    }

    const status =
        document.createElement("span");

    status.className =
        "status-dot";

    avatar.appendChild(status);


    // ========================================================
    // MESSAGE CONTENT
    // ========================================================

    const content =
        document.createElement("div");

    content.className =
        "message-content";


    // ========================================================
    // TOP ROW
    // ========================================================

    const top =
        document.createElement("div");

    top.className =
        "message-top";


    const usernameElement =
        document.createElement("strong");

    usernameElement.textContent =
        username;


    const time =
        document.createElement("time");

    time.textContent =
        formatTime(
            message.created_at
        );


    top.appendChild(
        usernameElement
    );

    top.appendChild(
        time
    );


    content.appendChild(
        top
    );


    // ========================================================
    // TEXT
    // ========================================================

    if (
        message.content &&
        message.content.trim()
    ) {

        const paragraph =
            document.createElement("p");

        paragraph.textContent =
            message.content;

        content.appendChild(
            paragraph
        );
    }


    // ========================================================
    // FILE / IMAGE
    // ========================================================

    if (
        message.file_url
    ) {

        const attachment =
            createAttachmentElement(
                message
            );

        content.appendChild(
            attachment
        );
    }


    // ========================================================
    // FINAL MESSAGE
    // ========================================================

    article.appendChild(
        avatar
    );

    article.appendChild(
        content
    );

    messages.appendChild(
        article
    );
}


// ============================================================
// CREATE ATTACHMENT ELEMENT
// ============================================================

function createAttachmentElement(
    message
) {

    const wrapper =
        document.createElement("div");

    wrapper.className =
        "message-attachment";


    const fileType =
        message.file_type ||
        "";


    // ========================================================
    // IMAGE
    // ========================================================

    if (
        fileType.startsWith("image/")
    ) {

        const image =
            document.createElement("img");

        image.src =
            message.file_url;

        image.alt =
            message.file_name ||
            "Image";

        image.loading =
            "lazy";

        image.style.maxWidth =
            "420px";

        image.style.maxHeight =
            "420px";

        image.style.borderRadius =
            "12px";

        image.style.display =
            "block";

        image.style.cursor =
            "pointer";


        image.addEventListener(
            "click",
            () => {

                window.open(
                    message.file_url,
                    "_blank"
                );
            }
        );


        wrapper.appendChild(
            image
        );


        if (message.file_name) {

            const caption =
                document.createElement("div");

            caption.textContent =
                message.file_name;

            caption.style.marginTop =
                "6px";

            caption.style.fontSize =
                "12px";

            caption.style.opacity =
                "0.7";

            wrapper.appendChild(
                caption
            );
        }

        return wrapper;
    }


    // ========================================================
    // OTHER FILE
    // ========================================================

    const fileCard =
        document.createElement("a");

    fileCard.href =
        message.file_url;

    fileCard.target =
        "_blank";

    fileCard.rel =
        "noopener noreferrer";

    fileCard.className =
        "file-attachment";


    const icon =
        document.createElement("i");

    icon.className =
        getFileIcon(fileType);


    const info =
        document.createElement("div");


    const name =
        document.createElement("strong");

    name.textContent =
        message.file_name ||
        "File";


    const size =
        document.createElement("small");

    size.textContent =
        formatFileSize(
            message.file_size
        );


    info.appendChild(
        name
    );

    info.appendChild(
        size
    );


    fileCard.appendChild(
        icon
    );

    fileCard.appendChild(
        info
    );


    wrapper.appendChild(
        fileCard
    );


    return wrapper;
}


// ============================================================
// FILE ICON
// ============================================================

function getFileIcon(
    type
) {

    if (!type) {
        return "fa-solid fa-file";
    }

    if (
        type.includes("pdf")
    ) {

        return "fa-solid fa-file-pdf";
    }

    if (
        type.includes("zip") ||
        type.includes("rar") ||
        type.includes("compressed")
    ) {

        return "fa-solid fa-file-zipper";
    }

    if (
        type.includes("word") ||
        type.includes("document")
    ) {

        return "fa-solid fa-file-word";
    }

    if (
        type.includes("sheet") ||
        type.includes("excel")
    ) {

        return "fa-solid fa-file-excel";
    }

    if (
        type.includes("audio")
    ) {

        return "fa-solid fa-file-audio";
    }

    if (
        type.includes("video")
    ) {

        return "fa-solid fa-file-video";
    }

    if (
        type.includes("text")
    ) {

        return "fa-solid fa-file-lines";
    }

    return "fa-solid fa-file";
}


// ============================================================
// FORMAT FILE SIZE
// ============================================================

function formatFileSize(
    bytes
) {

    if (
        !bytes ||
        bytes <= 0
    ) {

        return "";
    }

    const units = [
        "Bytes",
        "KB",
        "MB",
        "GB"
    ];

    const index =
        Math.floor(
            Math.log(bytes) /
            Math.log(1024)
        );

    const safeIndex =
        Math.min(
            index,
            units.length - 1
        );

    const value =
        bytes /
        Math.pow(
            1024,
            safeIndex
        );

    return (
        value.toFixed(
            safeIndex === 0
                ? 0
                : 1
        ) +
        " " +
        units[safeIndex]
    );
}


// ============================================================
// SEND MESSAGE
// ============================================================

async function sendMessage() {

    console.log(
        "sendMessage() called"
    );


    if (!currentUser) {

        alert(
            "Please sign in with Google first."
        );

        return;
    }


    if (!messageInput) {

        console.error(
            "messageInput was not found."
        );

        return;
    }


    const text =
        messageInput.value.trim();


    // ========================================================
    // ALLOW EMPTY TEXT IF FILE EXISTS
    // ========================================================

    if (
        !text &&
        !selectedFile
    ) {

        return;
    }


    if (
        text.length > 2000
    ) {

        alert(
            "Message must be 2000 characters or less."
        );

        return;
    }


    if (!currentChannelId) {

        await loadCurrentChannel();
    }


    if (!currentChannelId) {

        alert(
            "Channel could not be found."
        );

        return;
    }


    if (sendBtn) {
        sendBtn.disabled = true;
    }


    try {

        let uploadedFile = null;


        // ====================================================
        // UPLOAD FILE FIRST
        // ====================================================

        if (selectedFile) {

            uploadedFile =
                await uploadFile(
                    selectedFile
                );

            if (!uploadedFile) {

                return;
            }
        }


        // ====================================================
        // INSERT MESSAGE
        // ====================================================

        const messageData = {

            channel_id:
                currentChannelId,

            user_id:
                currentUser.id,

            content:
                text || "",

            file_url:
                uploadedFile?.url ||
                null,

            file_name:
                uploadedFile?.name ||
                null,

            file_type:
                uploadedFile?.type ||
                null,

            file_size:
                uploadedFile?.size ||
                null
        };


        console.log(
            "Sending message:",
            messageData
        );


        const {
            data,
            error
        } =
            await supabaseClient
                .from("messages")
                .insert(
                    messageData
                )
                .select(
                    `
                    id,
                    content,
                    created_at,
                    user_id,
                    channel_id,
                    file_url,
                    file_name,
                    file_type,
                    file_size
                    `
                )
                .single();


        if (error) {

            console.error(
                "Send message error:",
                error
            );

            alert(
                "Could not send message:\n\n" +
                error.message
            );

            return;
        }


        console.log(
            "Message sent successfully:",
            data
        );


        // ====================================================
        // CLEAR INPUT
        // ====================================================

        messageInput.value = "";


        clearSelectedFile();


        // ====================================================
        // GET OUR PROFILE
        // ====================================================

        const {
            data: profile,
            error: profileError
        } =
            await supabaseClient
                .from("profiles")
                .select(
                    "id, username, full_name, avatar_url"
                )
                .eq(
                    "id",
                    currentUser.id
                )
                .maybeSingle();


        if (profileError) {

            console.error(
                "Profile lookup error:",
                profileError
            );
        }


        // ====================================================
        // SHOW IMMEDIATELY
        // ====================================================

        renderMessage({

            ...data,

            profiles:
                profile || {

                    id:
                        currentUser.id,

                    username:
                        getUserName(
                            currentUser
                        ),

                    full_name:
                        getUserName(
                            currentUser
                        ),

                    avatar_url:
                        getUserAvatar(
                            currentUser
                        )
                }
        });


        scrollChatToBottom();


    } catch (error) {

        console.error(
            "Unexpected send error:",
            error
        );

        alert(
            "Something went wrong while sending."
        );


    } finally {

        if (sendBtn) {
            sendBtn.disabled = false;
        }

        if (messageInput) {
            messageInput.focus();
        }
    }
}


// ============================================================
// UPLOAD FILE
// ============================================================

async function uploadFile(
    file
) {

    if (!file) {
        return null;
    }


    // ========================================================
    // SIZE CHECK
    // ========================================================

    if (
        file.size >
        MAX_FILE_SIZE
    ) {

        alert(
            "File is too large.\n\nMaximum size is 25 MB."
        );

        return null;
    }


    console.log(
        "Uploading:",
        file.name
    );


    // ========================================================
    // UNIQUE FILE NAME
    // ========================================================

    const safeName =
        file.name
            .replace(
                /[^a-zA-Z0-9._-]/g,
                "_"
            );


    const filePath =
        currentUser.id +
        "/" +
        currentChannelId +
        "/" +
        Date.now() +
        "-" +
        Math.random()
            .toString(36)
            .substring(2, 10) +
        "-" +
        safeName;


    showUploadStatus(
        `Uploading ${file.name}...`
    );


    // ========================================================
    // SUPABASE STORAGE UPLOAD
    // ========================================================

    const {
        error
    } =
        await supabaseClient
            .storage
            .from(
                STORAGE_BUCKET
            )
            .upload(
                filePath,
                file,
                {
                    cacheControl:
                        "3600",

                    upsert:
                        false,

                    contentType:
                        file.type ||
                        "application/octet-stream"
                }
            );


    if (error) {

        console.error(
            "File upload error:",
            error
        );


        alert(
            "Could not upload file:\n\n" +
            error.message
        );


        hideUploadStatus();

        return null;
    }


    // ========================================================
    // GET PUBLIC URL
    // ========================================================

    const {
        data
    } =
        supabaseClient
            .storage
            .from(
                STORAGE_BUCKET
            )
            .getPublicUrl(
                filePath
            );


    if (!data?.publicUrl) {

        alert(
            "File uploaded, but its URL could not be created."
        );

        hideUploadStatus();

        return null;
    }


    hideUploadStatus();


    return {

        url:
            data.publicUrl,

        name:
            file.name,

        type:
            file.type,

        size:
            file.size,

        path:
            filePath
    };
}


// ============================================================
// SETUP FILE UPLOAD
// ============================================================

function setupFileUpload() {

    const attachButton =
        document.querySelector(
            ".composer .attach"
        );


    if (!attachButton) {

        console.warn(
            "Attach button not found."
        );

        return;
    }


    // ========================================================
    // HIDDEN FILE INPUT
    // ========================================================

    const fileInput =
        document.createElement(
            "input"
        );


    fileInput.type =
        "file";


    fileInput.accept =
        [
            "image/*",
            ".pdf",
            ".txt",
            ".doc",
            ".docx",
            ".xls",
            ".xlsx",
            ".ppt",
            ".pptx",
            ".zip",
            ".rar",
            ".7z"
        ].join(",");


    fileInput.style.display =
        "none";


    document.body.appendChild(
        fileInput
    );


    // ========================================================
    // CLICK +
    // ========================================================

    attachButton.addEventListener(
        "click",
        () => {

            fileInput.click();
        }
    );


    // ========================================================
    // FILE SELECTED
    // ========================================================

    fileInput.addEventListener(
        "change",
        () => {

            const file =
                fileInput.files?.[0];


            if (!file) {
                return;
            }


            selectedFile =
                file;


            showFilePreview(
                file
            );


            // Reset input so selecting
            // same file again works.
            fileInput.value = "";
        }
    );
}


// ============================================================
// SHOW FILE PREVIEW
// ============================================================

function showFilePreview(
    file
) {

    removeExistingFilePreview();


    const composerWrapper =
        document.querySelector(
            ".composer-wrapper"
        );


    if (!composerWrapper) {
        return;
    }


    const preview =
        document.createElement(
            "div"
        );


    preview.className =
        "selected-file-preview";


    preview.style.display =
        "flex";

    preview.style.alignItems =
        "center";

    preview.style.gap =
        "10px";

    preview.style.padding =
        "10px 14px";

    preview.style.marginBottom =
        "8px";

    preview.style.borderRadius =
        "10px";

    preview.style.background =
        "rgba(255,255,255,0.06)";


    // ========================================================
    // IMAGE THUMBNAIL
    // ========================================================

    if (
        file.type.startsWith(
            "image/"
        )
    ) {

        const image =
            document.createElement(
                "img"
            );

        image.src =
            URL.createObjectURL(
                file
            );

        image.style.width =
            "50px";

        image.style.height =
            "50px";

        image.style.objectFit =
            "cover";

        image.style.borderRadius =
            "8px";

        preview.appendChild(
            image
        );

    } else {

        const icon =
            document.createElement(
                "i"
            );

        icon.className =
            getFileIcon(
                file.type
            );

        icon.style.fontSize =
            "24px";

        preview.appendChild(
            icon
        );
    }


    // ========================================================
    // FILE INFO
    // ========================================================

    const info =
        document.createElement(
            "div"
        );

    info.style.flex =
        "1";


    const name =
        document.createElement(
            "strong"
        );

    name.textContent =
        file.name;

    name.style.display =
        "block";


    const size =
        document.createElement(
            "small"
        );

    size.textContent =
        formatFileSize(
            file.size
        );


    info.appendChild(
        name
    );

    info.appendChild(
        size
    );


    // ========================================================
    // REMOVE BUTTON
    // ========================================================

    const remove =
        document.createElement(
            "button"
        );

    remove.type =
        "button";

    remove.innerHTML =
        '<i class="fa-solid fa-xmark"></i>';

    remove.title =
        "Remove attachment";


    remove.style.border =
        "none";

    remove.style.background =
        "transparent";

    remove.style.color =
        "inherit";

    remove.style.cursor =
        "pointer";

    remove.style.fontSize =
        "18px";


    remove.addEventListener(
        "click",
        clearSelectedFile
    );


    preview.appendChild(
        info
    );

    preview.appendChild(
        remove
    );


    composerWrapper.insertBefore(
        preview,
        composerWrapper.firstChild
    );
}


// ============================================================
// CLEAR SELECTED FILE
// ============================================================

function clearSelectedFile() {

    selectedFile =
        null;

    removeExistingFilePreview();
}


// ============================================================
// REMOVE FILE PREVIEW
// ============================================================

function removeExistingFilePreview() {

    const preview =
        document.querySelector(
            ".selected-file-preview"
        );

    if (preview) {
        preview.remove();
    }
}


// ============================================================
// UPLOAD STATUS
// ============================================================

function showUploadStatus(
    text
) {

    let status =
        document.getElementById(
            "uploadStatus"
        );


    if (!status) {

        status =
            document.createElement(
                "div"
            );

        status.id =
            "uploadStatus";


        status.style.position =
            "fixed";

        status.style.bottom =
            "90px";

        status.style.left =
            "50%";

        status.style.transform =
            "translateX(-50%)";

        status.style.padding =
            "10px 18px";

        status.style.borderRadius =
            "10px";

        status.style.background =
            "#18181f";

        status.style.color =
            "white";

        status.style.zIndex =
            "9999";

        status.style.boxShadow =
            "0 8px 30px rgba(0,0,0,0.35)";


        document.body.appendChild(
            status
        );
    }


    status.textContent =
        text;

    status.style.display =
        "block";
}


// ============================================================
// HIDE UPLOAD STATUS
// ============================================================

function hideUploadStatus() {

    const status =
        document.getElementById(
            "uploadStatus"
        );

    if (status) {

        status.style.display =
            "none";
    }
}


// ============================================================
// EMOJI PICKER
// ============================================================

const emojis = [

    "😀",
    "😃",
    "😄",
    "😁",
    "😆",
    "😅",
    "😂",
    "🤣",
    "😊",
    "😇",
    "🙂",
    "🙃",
    "😉",
    "😌",
    "😍",
    "🥰",
    "😘",
    "😎",
    "🤩",
    "🥳",
    "🤔",
    "😐",
    "😑",
    "😶",
    "🙄",
    "😏",
    "😣",
    "😥",
    "😮",
    "🤐",
    "😯",
    "😪",
    "😫",
    "🥱",
    "😴",
    "🤗",
    "🤭",
    "🫡",
    "🤫",
    "🤪",
    "😜",
    "😝",
    "😛",
    "🤑",
    "🤗",
    "😱",
    "😨",
    "😢",
    "😭",
    "😡",
    "🤬",
    "❤️",
    "🧡",
    "💛",
    "💚",
    "💙",
    "💜",
    "🖤",
    "🤍",
    "💯",
    "🔥",
    "✨",
    "⭐",
    "🎉",
    "🎊",
    "👍",
    "👎",
    "👏",
    "🙌",
    "🙏",
    "💪",
    "👀",
    "💀",
    "🤣",
    "🇳🇵",
    "🎮",
    "🎵",
    "⚽",
    "🏆",
    "🍕",
    "☕",
    "❤️‍🔥"
];


// ============================================================
// SETUP EMOJI
// ============================================================

function setupEmojiPicker() {

    const emojiButton =
        findEmojiButton();


    if (!emojiButton) {

        console.warn(
            "Emoji button not found."
        );

        return;
    }


    emojiButton.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            toggleEmojiPicker(
                emojiButton
            );
        }
    );


    document.addEventListener(
        "click",
        event => {

            const picker =
                document.getElementById(
                    "emojiPicker"
                );

            if (
                picker &&
                !picker.contains(
                    event.target
                ) &&
                event.target !==
                    emojiButton
            ) {

                closeEmojiPicker();
            }
        }
    );
}


// ============================================================
// FIND EMOJI BUTTON
// ============================================================

function findEmojiButton() {

    const buttons =
        document.querySelectorAll(
            ".composer button"
        );


    for (
        const button of buttons
    ) {

        const icon =
            button.querySelector(
                "i"
            );


        if (
            icon &&
            (
                icon.classList.contains(
                    "fa-face-smile"
                ) ||
                icon.classList.contains(
                    "fa-regular"
                ) &&
                icon.classList.contains(
                    "fa-face-smile"
                )
            )
        ) {

            return button;
        }
    }


    return null;
}


// ============================================================
// TOGGLE EMOJI PICKER
// ============================================================

function toggleEmojiPicker(
    button
) {

    const existing =
        document.getElementById(
            "emojiPicker"
        );


    if (existing) {

        closeEmojiPicker();

        return;
    }


    const picker =
        document.createElement(
            "div"
        );


    picker.id =
        "emojiPicker";


    picker.style.position =
        "absolute";

    picker.style.bottom =
        "65px";

    picker.style.right =
        "10px";

    picker.style.width =
        "320px";

    picker.style.maxHeight =
        "280px";

    picker.style.overflowY =
        "auto";

    picker.style.padding =
        "12px";

    picker.style.borderRadius =
        "14px";

    picker.style.background =
        "#18181f";

    picker.style.border =
        "1px solid rgba(255,255,255,0.1)";

    picker.style.boxShadow =
        "0 15px 40px rgba(0,0,0,0.45)";

    picker.style.zIndex =
        "1000";


    emojis.forEach(
        emoji => {

            const emojiButton =
                document.createElement(
                    "button"
                );


            emojiButton.type =
                "button";


            emojiButton.textContent =
                emoji;


            emojiButton.style.border =
                "none";

            emojiButton.style.background =
                "transparent";

            emojiButton.style.fontSize =
                "23px";

            emojiButton.style.cursor =
                "pointer";

            emojiButton.style.padding =
                "5px";

            emojiButton.style.borderRadius =
                "6px";


            emojiButton.addEventListener(
                "mouseenter",
                () => {

                    emojiButton.style.background =
                        "rgba(255,255,255,0.1)";
                }
            );


            emojiButton.addEventListener(
                "mouseleave",
                () => {

                    emojiButton.style.background =
                        "transparent";
                }
            );


            emojiButton.addEventListener(
                "click",
                () => {

                    insertEmoji(
                        emoji
                    );
                }
            );


            picker.appendChild(
                emojiButton
            );
        }
    );


    const composer =
        document.querySelector(
            ".composer-wrapper"
        );


    if (!composer) {
        return;
    }


    composer.style.position =
        "relative";


    composer.appendChild(
        picker
    );


    emojiPickerOpen =
        true;
}


// ============================================================
// INSERT EMOJI
// ============================================================

function insertEmoji(
    emoji
) {

    if (!messageInput) {
        return;
    }


    const start =
        messageInput.selectionStart ??
        messageInput.value.length;


    const end =
        messageInput.selectionEnd ??
        messageInput.value.length;


    const before =
        messageInput.value.substring(
            0,
            start
        );


    const after =
        messageInput.value.substring(
            end
        );


    messageInput.value =
        before +
        emoji +
        after;


    const cursorPosition =
        start +
        emoji.length;


    messageInput.focus();


    messageInput.setSelectionRange(
        cursorPosition,
        cursorPosition
    );


    closeEmojiPicker();
}


// ============================================================
// CLOSE EMOJI PICKER
// ============================================================

function closeEmojiPicker() {

    const picker =
        document.getElementById(
            "emojiPicker"
        );


    if (picker) {
        picker.remove();
    }


    emojiPickerOpen =
        false;
}


// ============================================================
// SETUP MESSAGE SENDING
// ============================================================

function setupMessageSending() {

    if (sendBtn) {

        sendBtn.addEventListener(
            "click",
            sendMessage
        );
    }


    if (messageInput) {

        messageInput.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Enter" &&
                    !event.shiftKey
                ) {

                    event.preventDefault();

                    sendMessage();
                }
            }
        );
    }
}


// ============================================================
// REALTIME MESSAGE SUBSCRIPTION
// ============================================================

function subscribeToMessages() {

    if (!currentUser) {
        return;
    }


    if (realtimeMessageChannel) {

        supabaseClient.removeChannel(
            realtimeMessageChannel
        );

        realtimeMessageChannel =
            null;
    }


    realtimeMessageChannel =
        supabaseClient
            .channel(
                `nepzone-messages-${currentUser.id}`
            )
            .on(
                "postgres_changes",
                {
                    event:
                        "INSERT",

                    schema:
                        "public",

                    table:
                        "messages"
                },
                async payload => {

                    const newMessage =
                        payload.new;


                    if (!newMessage) {
                        return;
                    }


                    if (
                        newMessage.channel_id !==
                        currentChannelId
                    ) {

                        return;
                    }


                    const {
                        data: profile,
                        error
                    } =
                        await supabaseClient
                            .from("profiles")
                            .select(
                                "id, username, full_name, avatar_url"
                            )
                            .eq(
                                "id",
                                newMessage.user_id
                            )
                            .maybeSingle();


                    if (error) {

                        console.error(
                            "Realtime profile error:",
                            error
                        );
                    }


                    renderMessage({

                        ...newMessage,

                        profiles:
                            profile || null
                    });


                    scrollChatToBottom();
                }
            )
            .subscribe(
                status => {

                    console.log(
                        "Message realtime:",
                        status
                    );
                }
            );
}


// ============================================================
// GET ONLINE USER IDS
// ============================================================

function getOnlineUserIds() {

    if (!realtimePresenceChannel) {

        return new Set();
    }


    const state =
        realtimePresenceChannel
            .presenceState();


    const onlineIds =
        new Set();


    Object.values(state).forEach(
        presences => {

            presences.forEach(
                presence => {

                    if (
                        presence.user_id
                    ) {

                        onlineIds.add(
                            presence.user_id
                        );
                    }
                }
            );
        }
    );


    return onlineIds;
}


// ============================================================
// LOAD MEMBERS
// ============================================================

async function loadMembers() {

    if (
        !currentUser ||
        !membersList ||
        !offlineMembersList
    ) {

        return;
    }


    const {
        data,
        error
    } =
        await supabaseClient
            .from("profiles")
            .select(
                "id, username, full_name, avatar_url"
            )
            .order(
                "full_name",
                {
                    ascending: true
                }
            );


    if (error) {

        console.error(
            "Members loading error:",
            error
        );

        return;
    }


    renderMembers(
        data || []
    );
}


// ============================================================
// REALTIME PRESENCE
// ============================================================

function subscribeToPresence() {

    if (!currentUser) {
        return;
    }


    if (realtimePresenceChannel) {

        supabaseClient.removeChannel(
            realtimePresenceChannel
        );

        realtimePresenceChannel =
            null;
    }


    realtimePresenceChannel =
        supabaseClient
            .channel(
                "nepzone-online-users"
            );


    realtimePresenceChannel
        .on(
            "presence",
            {
                event:
                    "sync"
            },
            () => {

                loadMembers();
            }
        )
        .on(
            "presence",
            {
                event:
                    "join"
            },
            () => {

                loadMembers();
            }
        )
        .on(
            "presence",
            {
                event:
                    "leave"
            },
            () => {

                loadMembers();
            }
        )
        .subscribe(
            async status => {

                console.log(
                    "Presence:",
                    status
                );


                if (
                    status ===
                    "SUBSCRIBED"
                ) {

                    await realtimePresenceChannel
                        .track(
                            {
                                user_id:
                                    currentUser.id,

                                name:
                                    getUserName(
                                        currentUser
                                    )
                            }
                        );


                    await loadMembers();
                }
            }
        );
}


// ============================================================
// RENDER MEMBERS
// ============================================================

function renderMembers(
    profiles
) {

    if (
        !membersList ||
        !offlineMembersList
    ) {

        return;
    }


    const onlineIds =
        getOnlineUserIds();


    membersList.innerHTML =
        "";

    offlineMembersList.innerHTML =
        "";


    const onlineProfiles =
        profiles.filter(
            profile =>
                onlineIds.has(
                    profile.id
                )
        );


    const offlineProfiles =
        profiles.filter(
            profile =>
                !onlineIds.has(
                    profile.id
                )
        );


    onlineProfiles.forEach(
        profile => {

            membersList.appendChild(
                createMemberElement(
                    profile,
                    true
                )
            );
        }
    );


    offlineProfiles.forEach(
        profile => {

            offlineMembersList.appendChild(
                createMemberElement(
                    profile,
                    false
                )
            );
        }
    );


    updateMemberCounts(
        onlineProfiles.length,
        offlineProfiles.length
    );
}


// ============================================================
// CREATE MEMBER ELEMENT
// ============================================================

function createMemberElement(
    profile,
    online
) {

    const member =
        document.createElement(
            "div"
        );


    member.className =
        online
            ? "member"
            : "member offline-user";


    member.dataset.userId =
        profile.id;


    const name =
        profile.full_name ||
        profile.username ||
        "User";


    const avatar =
        document.createElement(
            "div"
        );


    avatar.className =
        online
            ? "avatar"
            : "avatar gray";


    if (profile.avatar_url) {

        const image =
            document.createElement(
                "img"
            );


        image.src =
            profile.avatar_url;


        image.alt =
            "";


        image.style.width =
            "100%";

        image.style.height =
            "100%";

        image.style.objectFit =
            "cover";

        image.style.borderRadius =
            "11px";


        avatar.appendChild(
            image
        );

    } else {

        avatar.textContent =
            getInitial(name);
    }


    if (online) {

        const status =
            document.createElement(
                "span"
            );


        status.className =
            "status-dot";


        avatar.appendChild(
            status
        );
    }


    const info =
        document.createElement(
            "div"
        );


    const strong =
        document.createElement(
            "strong"
        );


    strong.textContent =
        name;


    info.appendChild(
        strong
    );


    if (online) {

        const small =
            document.createElement(
                "small"
            );


        small.textContent =
            "Online";


        info.appendChild(
            small
        );
    }


    member.appendChild(
        avatar
    );

    member.appendChild(
        info
    );


    member.addEventListener(
        "dblclick",
        () => {

            openMemberProfile(
                profile
            );
        }
    );


    return member;
}


// ============================================================
// MEMBER COUNTS
// ============================================================

function updateMemberCounts(
    onlineCount,
    offlineCount
) {

    const headers =
        document.querySelectorAll(
            ".members-header"
        );


    headers.forEach(
        header => {

            const span =
                header.querySelector(
                    "span"
                );


            if (!span) {
                return;
            }


            if (
                header.classList.contains(
                    "offline"
                )
            ) {

                span.textContent =
                    `OFFLINE — ${offlineCount}`;

            } else {

                span.textContent =
                    `ONLINE — ${onlineCount}`;
            }
        }
    );
}


// ============================================================
// OPEN PROFILE
// ============================================================

function openMemberProfile(
    profile
) {

    if (!profileModal) {
        return;
    }


    const name =
        profile.full_name ||
        profile.username ||
        "User";


    const profileName =
        document.getElementById(
            "profileName"
        );


    const profileUsername =
        document.getElementById(
            "profileUsername"
        );


    const profileAvatar =
        document.querySelector(
            ".profile-avatar"
        );


    if (profileName) {

        profileName.textContent =
            name;
    }


    if (profileUsername) {

        const username =
            profile.username ||
            name
                .toLowerCase()
                .replace(
                    /\s+/g,
                    ""
                );


        profileUsername.textContent =
            "@" + username;
    }


    if (profileAvatar) {

        profileAvatar.innerHTML =
            "";


        if (profile.avatar_url) {

            const image =
                document.createElement(
                    "img"
                );


            image.src =
                profile.avatar_url;


            image.alt =
                "";


            image.style.width =
                "100%";

            image.style.height =
                "100%";

            image.style.objectFit =
                "cover";

            image.style.borderRadius =
                "50%";


            profileAvatar.appendChild(
                image
            );

        } else {

            profileAvatar.textContent =
                getInitial(name);
        }
    }


    profileModal.classList.remove(
        "hidden"
    );
}


// ============================================================
// CHANNEL SWITCHING
// ============================================================

function setupChannelSwitching() {

    const channelButtons =
        document.querySelectorAll(
            ".channel"
        );


    channelButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                async () => {

                    const channelKey =
                        button.dataset.channel;


                    if (
                        !channels[channelKey]
                    ) {

                        console.error(
                            "Unknown channel:",
                            channelKey
                        );

                        return;
                    }


                    if (
                        isSwitchingChannel
                    ) {

                        return;
                    }


                    isSwitchingChannel =
                        true;


                    try {

                        channelButtons.forEach(
                            btn => {

                                btn.classList.remove(
                                    "active-channel"
                                );
                            }
                        );


                        button.classList.add(
                            "active-channel"
                        );


                        currentChannel =
                            channelKey;


                        const channelInfo =
                            channels[channelKey];


                        updateChannelUI(
                            channelInfo
                        );


                        if (channelSidebar) {

                            channelSidebar.classList.remove(
                                "open"
                            );
                        }


                        const channelData =
                            await getChannel(
                                channelKey
                            );


                        if (!channelData) {

                            console.error(
                                "Database channel not found:",
                                channelKey
                            );

                            return;
                        }


                        currentChannelId =
                            channelData.id;


                        clearSelectedFile();


                        await loadMessages();


                    } finally {

                        isSwitchingChannel =
                            false;
                    }
                }
            );
        }
    );
}


// ============================================================
// CHANNEL SEARCH
// ============================================================

function setupChannelSearch() {

    if (!channelSearch) {
        return;
    }


    const channelButtons =
        document.querySelectorAll(
            ".channel"
        );


    channelSearch.addEventListener(
        "input",
        () => {

            const search =
                channelSearch.value
                    .toLowerCase()
                    .trim();


            channelButtons.forEach(
                button => {

                    const name =
                        (
                            button.dataset.channel ||
                            ""
                        ).toLowerCase();


                    button.style.display =
                        name.includes(search)
                            ? "flex"
                            : "none";
                }
            );
        }
    );
}


// ============================================================
// MESSAGE SEARCH
// ============================================================

function setupMessageSearch() {

    if (!messageSearch) {
        return;
    }


    messageSearch.addEventListener(
        "input",
        () => {

            const search =
                messageSearch.value
                    .toLowerCase()
                    .trim();


            const allMessages =
                document.querySelectorAll(
                    ".message"
                );


            allMessages.forEach(
                message => {

                    const text =
                        message.textContent
                            .toLowerCase();


                    message.style.display =
                        (
                            !search ||
                            text.includes(search)
                        )
                            ? "flex"
                            : "none";
                }
            );
        }
    );
}


// ============================================================
// FORMAT TIME
// ============================================================

function formatTime(
    timestamp
) {

    if (!timestamp) {
        return "";
    }


    return new Date(
        timestamp
    ).toLocaleTimeString(
        [],
        {
            hour:
                "numeric",

            minute:
                "2-digit"
        }
    );
}


// ============================================================
// SCROLL CHAT
// ============================================================

function scrollChatToBottom() {

    if (!messages) {
        return;
    }


    messages.scrollTop =
        messages.scrollHeight;


    const chat =
        document.querySelector(
            ".chat"
        );


    if (chat) {

        chat.scrollTop =
            chat.scrollHeight;
    }
}


// ============================================================
// MEMBERS TOGGLE
// ============================================================

function setupMembersToggle() {

    if (!membersToggle) {
        return;
    }


    membersToggle.addEventListener(
        "click",
        () => {

            if (
                window.innerWidth <= 1100 &&
                membersSidebar
            ) {

                const isHidden =
                    getComputedStyle(
                        membersSidebar
                    ).display ===
                    "none";


                membersSidebar.style.display =
                    isHidden
                        ? "block"
                        : "none";
            }
        }
    );
}


// ============================================================
// MOBILE MENU
// ============================================================

function setupMobileMenu() {

    if (!mobileMenu) {
        return;
    }


    mobileMenu.addEventListener(
        "click",
        () => {

            if (!channelSidebar) {
                return;
            }


            channelSidebar.classList.toggle(
                "open"
            );
        }
    );


    document.addEventListener(
        "click",
        event => {

            if (
                window.innerWidth <= 750 &&
                channelSidebar &&
                channelSidebar.classList.contains(
                    "open"
                ) &&
                !channelSidebar.contains(
                    event.target
                ) &&
                mobileMenu &&
                !mobileMenu.contains(
                    event.target
                )
            ) {

                channelSidebar.classList.remove(
                    "open"
                );
            }
        }
    );
}


// ============================================================
// PROFILE / SETTINGS
// ============================================================

function setupProfileControls() {

    const userPanel =
        document.querySelector(
            ".user-panel"
        );


    if (
        userPanel &&
        profileModal
    ) {

        userPanel.addEventListener(
            "dblclick",
            () => {

                if (!currentUser) {
                    return;
                }


                openMemberProfile({

                    id:
                        currentUser.id,

                    username:
                        currentUser
                            .user_metadata
                            ?.user_name,

                    full_name:
                        getUserName(
                            currentUser
                        ),

                    avatar_url:
                        getUserAvatar(
                            currentUser
                        )
                });
            }
        );
    }


    if (
        settingsBtn &&
        profileModal
    ) {

        settingsBtn.addEventListener(
            "click",
            () => {

                if (!currentUser) {
                    return;
                }


                openMemberProfile({

                    id:
                        currentUser.id,

                    username:
                        currentUser
                            .user_metadata
                            ?.user_name,

                    full_name:
                        getUserName(
                            currentUser
                        ),

                    avatar_url:
                        getUserAvatar(
                            currentUser
                        )
                });
            }
        );
    }


    if (
        closeProfile &&
        profileModal
    ) {

        closeProfile.addEventListener(
            "click",
            () => {

                profileModal.classList.add(
                    "hidden"
                );
            }
        );
    }


    if (profileModal) {

        profileModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    profileModal
                ) {

                    profileModal.classList.add(
                        "hidden"
                    );
                }
            }
        );
    }
}


// ============================================================
// STOP REALTIME
// ============================================================

function stopRealtime() {

    if (realtimeMessageChannel) {

        supabaseClient.removeChannel(
            realtimeMessageChannel
        );

        realtimeMessageChannel =
            null;
    }


    if (realtimePresenceChannel) {

        supabaseClient.removeChannel(
            realtimePresenceChannel
        );

        realtimePresenceChannel =
            null;
    }
}


// ============================================================
// START APP
// ============================================================

async function startApp(
    user
) {

    if (!user) {
        return;
    }


    if (
        appStartedForUser ===
        user.id
    ) {

        return;
    }


    appStartedForUser =
        user.id;


    currentUser =
        user;


    console.log(
        "Starting NepZone for:",
        getUserName(user)
    );


    hideLogin();


    updateUserProfile(
        currentUser
    );


    await ensureProfile();


    await loadMembers();


    await loadCurrentChannel();


    subscribeToMessages();


    subscribeToPresence();
}


// ============================================================
// AUTH LISTENER
// ============================================================

function setupAuthListener() {

    supabaseClient.auth.onAuthStateChange(
        (
            event,
            session
        ) => {

            console.log(
                "Auth event:",
                event
            );


            if (session) {

                currentUser =
                    session.user;


                setTimeout(
                    () => {

                        startApp(
                            session.user
                        );

                    },
                    0
                );

            } else {

                currentUser =
                    null;

                appStartedForUser =
                    null;

                stopRealtime();

                showLogin();
            }
        }
    );
}


// ============================================================
// CHECK EXISTING LOGIN
// ============================================================

async function checkUser() {

    const {
        data,
        error
    } =
        await supabaseClient.auth.getSession();


    if (error) {

        console.error(
            "Session error:",
            error
        );

        showLogin();

        return;
    }


    const session =
        data?.session;


    if (session) {

        currentUser =
            session.user;


        await startApp(
            session.user
        );

    } else {

        currentUser =
            null;

        showLogin();
    }
}


// ============================================================
// INITIALIZE NEPZONE
// ============================================================

async function initializeNepZone() {

    console.log(
        "Initializing NepZone..."
    );


    getElements();


    setupGoogleLogin();

    setupMessageSending();

    setupFileUpload();

    setupEmojiPicker();

    setupChannelSwitching();

    setupChannelSearch();

    setupMessageSearch();

    setupMembersToggle();

    setupMobileMenu();

    setupProfileControls();

    setupAuthListener();


    await checkUser();


    console.log(
        "NepZone initialized successfully."
    );
}


// ============================================================
// START
// ============================================================

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeNepZone
    );

} else {

    initializeNepZone();
}
// ============================================================
// FRIEND SYSTEM
// ============================================================

let currentProfileBeingViewed = null;


// ============================================================
// GET FRIENDSHIP BETWEEN TWO USERS
// ============================================================

async function getFriendship(userId) {

    if (!currentUser || !userId) {
        return null;
    }

    const {
        data,
        error
    } = await supabaseClient
        .from("friendships")
        .select(`
            id,
            requester_id,
            addressee_id,
            status,
            created_at,
            updated_at
        `)
        .or(
            `and(requester_id.eq.${currentUser.id},addressee_id.eq.${userId}),and(requester_id.eq.${userId},addressee_id.eq.${currentUser.id})`
        )
        .maybeSingle();

    if (error) {

        console.error(
            "Friendship lookup error:",
            error
        );

        return null;
    }

    return data || null;
}


// ============================================================
// CREATE FRIEND BUTTON AREA
// ============================================================

function createFriendControls() {

    let container =
        document.getElementById(
            "friendControls"
        );

    if (container) {
        return container;
    }

    container =
        document.createElement("div");

    container.id =
        "friendControls";

    container.style.marginTop =
        "18px";

    container.style.display =
        "flex";

    container.style.flexDirection =
        "column";

    container.style.gap =
        "8px";

    return container;
}


// ============================================================
// CREATE FRIEND BUTTON
// ============================================================

function createFriendButton(
    text,
    className,
    callback
) {

    const button =
        document.createElement("button");

    button.type =
        "button";

    button.textContent =
        text;

    button.className =
        className || "";

    button.style.width =
        "100%";

    button.style.padding =
        "10px 14px";

    button.style.border =
        "none";

    button.style.borderRadius =
        "9px";

    button.style.cursor =
        "pointer";

    button.style.fontWeight =
        "600";

    button.style.fontSize =
        "14px";

    button.style.background =
        "rgba(255,255,255,0.08)";

    button.style.color =
        "inherit";

    button.addEventListener(
        "click",
        callback
    );

    return button;
}


// ============================================================
// RENDER FRIEND CONTROLS
// ============================================================

async function renderFriendControls(
    profile
) {

    if (!profileModal || !profile) {
        return;
    }

    currentProfileBeingViewed =
        profile;

    const profileName =
        profile.full_name ||
        profile.username ||
        "User";

    let container =
        document.getElementById(
            "friendControls"
        );

    if (!container) {

        container =
            createFriendControls();

        const profileContent =
            profileModal.querySelector(
                ".profile-content"
            ) ||
            profileModal.querySelector(
                ".profile-card"
            ) ||
            profileModal.firstElementChild;

        if (profileContent) {

            profileContent.appendChild(
                container
            );

        } else {

            profileModal.appendChild(
                container
            );
        }
    }

    container.innerHTML = "";

    // --------------------------------------------------------
    // OWN PROFILE
    // --------------------------------------------------------

    if (
        currentUser &&
        profile.id === currentUser.id
    ) {

        const ownLabel =
            document.createElement("div");

        ownLabel.textContent =
            "This is your profile.";

        ownLabel.style.opacity =
            "0.65";

        ownLabel.style.fontSize =
            "13px";

        container.appendChild(
            ownLabel
        );

        return;
    }

    if (!currentUser) {
        return;
    }

    // --------------------------------------------------------
    // LOADING
    // --------------------------------------------------------

    const loading =
        document.createElement("small");

    loading.textContent =
        "Checking friendship...";

    loading.style.opacity =
        "0.6";

    container.appendChild(
        loading
    );


    const friendship =
        await getFriendship(
            profile.id
        );


    container.innerHTML = "";


    // --------------------------------------------------------
    // NO FRIENDSHIP
    // --------------------------------------------------------

    if (!friendship) {

        const button =
            createFriendButton(
                "➕ Add Friend",
                "add-friend-button",
                async () => {

                    await sendFriendRequest(
                        profile.id
                    );
                }
            );

        container.appendChild(
            button
        );

        return;
    }


    // --------------------------------------------------------
    // ACCEPTED
    // --------------------------------------------------------

    if (
        friendship.status ===
        "accepted"
    ) {

        const label =
            document.createElement("div");

        label.textContent =
            "✓ Friends";

        label.style.textAlign =
            "center";

        label.style.padding =
            "9px";

        label.style.borderRadius =
            "9px";

        label.style.background =
            "rgba(60, 200, 120, 0.12)";

        label.style.color =
            "#6ee7a0";

        label.style.fontWeight =
            "600";

        container.appendChild(
            label
        );


        const removeButton =
            createFriendButton(
                "Remove Friend",
                "remove-friend-button",
                async () => {

                    await removeFriend(
                        friendship.id
                    );
                }
            );

        container.appendChild(
            removeButton
        );

        return;
    }


    // --------------------------------------------------------
    // CURRENT USER SENT REQUEST
    // --------------------------------------------------------

    if (
        friendship.status ===
        "pending" &&
        friendship.requester_id ===
        currentUser.id
    ) {

        const label =
            document.createElement("div");

        label.textContent =
            "📨 Friend request sent";

        label.style.textAlign =
            "center";

        label.style.padding =
            "9px";

        label.style.borderRadius =
            "9px";

        label.style.background =
            "rgba(255,255,255,0.06)";

        label.style.opacity =
            "0.8";

        container.appendChild(
            label
        );


        const cancelButton =
            createFriendButton(
                "Cancel Request",
                "cancel-friend-button",
                async () => {

                    await removeFriend(
                        friendship.id
                    );
                }
            );

        container.appendChild(
            cancelButton
        );

        return;
    }


    // --------------------------------------------------------
    // OTHER USER SENT REQUEST
    // --------------------------------------------------------

    if (
        friendship.status ===
        "pending" &&
        friendship.addressee_id ===
        currentUser.id
    ) {

        const label =
            document.createElement("div");

        label.textContent =
            `📨 ${profileName} wants to be your friend`;

        label.style.fontSize =
            "13px";

        label.style.opacity =
            "0.8";

        container.appendChild(
            label
        );


        const acceptButton =
            createFriendButton(
                "✓ Accept",
                "accept-friend-button",
                async () => {

                    await acceptFriendRequest(
                        friendship.id
                    );
                }
            );

        container.appendChild(
            acceptButton
        );


        const declineButton =
            createFriendButton(
                "✕ Decline",
                "decline-friend-button",
                async () => {

                    await declineFriendRequest(
                        friendship.id
                    );
                }
            );

        container.appendChild(
            declineButton
        );
    }
}


// ============================================================
// SEND FRIEND REQUEST
// ============================================================

async function sendFriendRequest(
    addresseeId
) {

    if (!currentUser) {

        alert(
            "Please sign in first."
        );

        return;
    }


    if (
        !addresseeId ||
        addresseeId ===
        currentUser.id
    ) {

        alert(
            "You cannot add yourself."
        );

        return;
    }


    const existing =
        await getFriendship(
            addresseeId
        );


    if (existing) {

        alert(
            "A friendship or friend request already exists."
        );

        return;
    }


    const {
        error
    } =
        await supabaseClient
            .from("friendships")
            .insert({

                requester_id:
                    currentUser.id,

                addressee_id:
                    addresseeId,

                status:
                    "pending"
            });


    if (error) {

        console.error(
            "Send friend request error:",
            error
        );

        alert(
            "Could not send friend request:\n\n" +
            error.message
        );

        return;
    }


    alert(
        "Friend request sent!"
    );


    if (
        currentProfileBeingViewed
    ) {

        await renderFriendControls(
            currentProfileBeingViewed
        );
    }
}


// ============================================================
// ACCEPT FRIEND REQUEST
// ============================================================

async function acceptFriendRequest(
    friendshipId
) {

    if (!currentUser) {
        return;
    }


    const {
        error
    } =
        await supabaseClient
            .from("friendships")
            .update({

                status:
                    "accepted",

                updated_at:
                    new Date().toISOString()
            })
            .eq(
                "id",
                friendshipId
            )
            .eq(
                "addressee_id",
                currentUser.id
            );


    if (error) {

        console.error(
            "Accept friend request error:",
            error
        );

        alert(
            "Could not accept friend request:\n\n" +
            error.message
        );

        return;
    }


    alert(
        "Friend request accepted!"
    );


    if (
        currentProfileBeingViewed
    ) {

        await renderFriendControls(
            currentProfileBeingViewed
        );
    }

    await loadFriends();
}


// ============================================================
// DECLINE FRIEND REQUEST
// ============================================================

async function declineFriendRequest(
    friendshipId
) {

    if (!currentUser) {
        return;
    }


    const {
        error
    } =
        await supabaseClient
            .from("friendships")
            .update({

                status:
                    "declined",

                updated_at:
                    new Date().toISOString()
            })
            .eq(
                "id",
                friendshipId
            )
            .eq(
                "addressee_id",
                currentUser.id
            );


    if (error) {

        console.error(
            "Decline friend request error:",
            error
        );

        alert(
            "Could not decline friend request:\n\n" +
            error.message
        );

        return;
    }


    alert(
        "Friend request declined."
    );


    if (
        currentProfileBeingViewed
    ) {

        await renderFriendControls(
            currentProfileBeingViewed
        );
    }


    await loadFriends();
}


// ============================================================
// REMOVE FRIEND / CANCEL REQUEST
// ============================================================

async function removeFriend(
    friendshipId
) {

    if (!currentUser) {
        return;
    }


    const confirmed =
        confirm(
            "Are you sure you want to remove this friendship?"
        );


    if (!confirmed) {
        return;
    }


    const {
        error
    } =
        await supabaseClient
            .from("friendships")
            .delete()
            .eq(
                "id",
                friendshipId
            );


    if (error) {

        console.error(
            "Remove friendship error:",
            error
        );

        alert(
            "Could not remove friendship:\n\n" +
            error.message
        );

        return;
    }


    alert(
        "Friendship removed."
    );


    if (
        currentProfileBeingViewed
    ) {

        await renderFriendControls(
            currentProfileBeingViewed
        );
    }


    await loadFriends();
}


// ============================================================
// LOAD FRIENDS
// ============================================================

async function loadFriends() {

    if (!currentUser) {
        return [];
    }


    const {
        data,
        error
    } =
        await supabaseClient
            .from("friendships")
            .select(`
                id,
                requester_id,
                addressee_id,
                status
            `)
            .eq(
                "status",
                "accepted"
            )
            .or(
                `requester_id.eq.${currentUser.id},addressee_id.eq.${currentUser.id}`
            );


    if (error) {

        console.error(
            "Friends loading error:",
            error
        );

        return [];
    }


    if (
        !data ||
        data.length === 0
    ) {

        return [];
    }


    const friendIds =
        data.map(
            friendship =>
                friendship.requester_id ===
                currentUser.id
                    ? friendship.addressee_id
                    : friendship.requester_id
        );


    const {
        data: profiles,
        error: profileError
    } =
        await supabaseClient
            .from("profiles")
            .select(
                "id, username, full_name, avatar_url"
            )
            .in(
                "id",
                friendIds
            );


    if (profileError) {

        console.error(
            "Friend profiles loading error:",
            profileError
        );

        return [];
    }


    return profiles || [];
}


// ============================================================
// LOAD FRIEND REQUESTS
// ============================================================

async function loadFriendRequests() {

    if (!currentUser) {
        return [];
    }


    const {
        data,
        error
    } =
        await supabaseClient
            .from("friendships")
            .select(`
                id,
                requester_id,
                addressee_id,
                status
            `)
            .eq(
                "addressee_id",
                currentUser.id
            )
            .eq(
                "status",
                "pending"
            );


    if (error) {

        console.error(
            "Friend requests loading error:",
            error
        );

        return [];
    }


    if (
        !data ||
        data.length === 0
    ) {

        return [];
    }


    const requesterIds =
        data.map(
            friendship =>
                friendship.requester_id
        );


    const {
        data: profiles,
        error: profileError
    } =
        await supabaseClient
            .from("profiles")
            .select(
                "id, username, full_name, avatar_url"
            )
            .in(
                "id",
                requesterIds
            );


    if (profileError) {

        console.error(
            "Request profiles loading error:",
            profileError
        );

        return [];
    }


    return data.map(
        friendship => {

            const profile =
                (profiles || []).find(
                    item =>
                        item.id ===
                        friendship.requester_id
                );

            return {

                ...friendship,

                profile:
                    profile || null
            };
        }
    );
}


// ============================================================
// CREATE FRIENDS PANEL
// ============================================================

function createFriendsPanel() {

    let panel =
        document.getElementById(
            "friendsPanel"
        );


    if (panel) {
        return panel;
    }


    panel =
        document.createElement(
            "div"
        );


    panel.id =
        "friendsPanel";


    panel.style.position =
        "fixed";

    panel.style.top =
        "80px";

    panel.style.right =
        "30px";

    panel.style.width =
        "340px";

    panel.style.maxWidth =
        "calc(100vw - 40px)";

    panel.style.maxHeight =
        "70vh";

    panel.style.overflowY =
        "auto";

    panel.style.background =
        "#18181f";

    panel.style.border =
        "1px solid rgba(255,255,255,0.1)";

    panel.style.borderRadius =
        "14px";

    panel.style.padding =
        "18px";

    panel.style.zIndex =
        "9998";

    panel.style.boxShadow =
        "0 20px 60px rgba(0,0,0,0.45)";

    panel.style.display =
        "none";


    document.body.appendChild(
        panel
    );


    return panel;
}


// ============================================================
// FRIEND AVATAR
// ============================================================

function createFriendAvatar(
    profile
) {

    const avatar =
        document.createElement(
            "div"
        );


    avatar.style.width =
        "40px";

    avatar.style.height =
        "40px";

    avatar.style.minWidth =
        "40px";

    avatar.style.borderRadius =
        "50%";

    avatar.style.background =
        "rgba(255,255,255,0.1)";

    avatar.style.display =
        "flex";

    avatar.style.alignItems =
        "center";

    avatar.style.justifyContent =
        "center";

    avatar.style.overflow =
        "hidden";


    if (profile?.avatar_url) {

        const image =
            document.createElement(
                "img"
            );

        image.src =
            profile.avatar_url;

        image.alt =
            "";

        image.style.width =
            "100%";

        image.style.height =
            "100%";

        image.style.objectFit =
            "cover";


        avatar.appendChild(
            image
        );

    } else {

        avatar.textContent =
            getInitial(
                profile?.full_name ||
                profile?.username ||
                "U"
            );
    }


    return avatar;
}


// ============================================================
// RENDER FRIENDS PANEL
// ============================================================

async function renderFriendsPanel() {

    const panel =
        createFriendsPanel();


    panel.innerHTML = "";


    const header =
        document.createElement(
            "div"
        );


    header.style.display =
        "flex";

    header.style.justifyContent =
        "space-between";

    header.style.alignItems =
        "center";

    header.style.marginBottom =
        "15px";


    const title =
        document.createElement(
            "h2"
        );


    title.textContent =
        "Friends";

    title.style.margin =
        "0";


    const close =
        document.createElement(
            "button"
        );


    close.textContent =
        "✕";

    close.type =
        "button";

    close.style.border =
        "none";

    close.style.background =
        "transparent";

    close.style.color =
        "inherit";

    close.style.cursor =
        "pointer";

    close.style.fontSize =
        "18px";


    close.addEventListener(
        "click",
        () => {

            panel.style.display =
                "none";
        }
    );


    header.appendChild(
        title
    );

    header.appendChild(
        close
    );

    panel.appendChild(
        header
    );


    // --------------------------------------------------------
    // REQUESTS
    // --------------------------------------------------------

    const requests =
        await loadFriendRequests();


    if (requests.length > 0) {

        const requestTitle =
            document.createElement(
                "h3"
            );

        requestTitle.textContent =
            `Friend Requests (${requests.length})`;

        requestTitle.style.fontSize =
            "14px";

        requestTitle.style.margin =
            "12px 0 8px";


        panel.appendChild(
            requestTitle
        );


        requests.forEach(
            request => {

                const profile =
                    request.profile || {};


                const row =
                    document.createElement(
                        "div"
                    );


                row.style.display =
                    "flex";

                row.style.alignItems =
                    "center";

                row.style.gap =
                    "10px";

                row.style.padding =
                    "9px 0";


                row.appendChild(
                    createFriendAvatar(
                        profile
                    )
                );


                const info =
                    document.createElement(
                        "div"
                    );

                info.style.flex =
                    "1";


                const name =
                    document.createElement(
                        "strong"
                    );

                name.textContent =
                    profile.full_name ||
                    profile.username ||
                    "User";


                info.appendChild(
                    name
                );


                const buttons =
                    document.createElement(
                        "div"
                    );

                buttons.style.display =
                    "flex";

                buttons.style.gap =
                    "5px";


                const accept =
                    document.createElement(
                        "button"
                    );

                accept.textContent =
                    "✓";

                accept.title =
                    "Accept";


                accept.addEventListener(
                    "click",
                    async () => {

                        await acceptFriendRequest(
                            request.id
                        );

                        await renderFriendsPanel();
                    }
                );


                const decline =
                    document.createElement(
                        "button"
                    );

                decline.textContent =
                    "✕";

                decline.title =
                    "Decline";


                decline.addEventListener(
                    "click",
                    async () => {

                        await declineFriendRequest(
                            request.id
                        );

                        await renderFriendsPanel();
                    }
                );


                buttons.appendChild(
                    accept
                );

                buttons.appendChild(
                    decline
                );


                row.appendChild(
                    info
                );

                row.appendChild(
                    buttons
                );


                panel.appendChild(
                    row
                );
            }
        );
    }


    // --------------------------------------------------------
    // FRIEND LIST
    // --------------------------------------------------------

    const friends =
        await loadFriends();


    const friendTitle =
        document.createElement(
            "h3"
        );


    friendTitle.textContent =
        `Your Friends (${friends.length})`;

    friendTitle.style.fontSize =
        "14px";

    friendTitle.style.margin =
        "18px 0 8px";


    panel.appendChild(
        friendTitle
    );


    if (friends.length === 0) {

        const empty =
            document.createElement(
                "p"
            );

        empty.textContent =
            "You don't have any friends yet.";

        empty.style.opacity =
            "0.6";

        empty.style.fontSize =
            "13px";


        panel.appendChild(
            empty
        );

    } else {

        friends.forEach(
            profile => {

                const row =
                    document.createElement(
                        "div"
                    );


                row.style.display =
                    "flex";

                row.style.alignItems =
                    "center";

                row.style.gap =
                    "10px";

                row.style.padding =
                    "9px 0";


                row.appendChild(
                    createFriendAvatar(
                        profile
                    )
                );


                const info =
                    document.createElement(
                        "div"
                    );

                info.style.flex =
                    "1";


                const name =
                    document.createElement(
                        "strong"
                    );

                name.textContent =
                    profile.full_name ||
                    profile.username ||
                    "User";


                info.appendChild(
                    name
                );


                const remove =
                    document.createElement(
                        "button"
                    );


                remove.textContent =
                    "Remove";


                remove.type =
                    "button";


                remove.style.fontSize =
                    "12px";

                remove.style.padding =
                    "5px 8px";

                remove.style.border =
                    "none";

                remove.style.borderRadius =
                    "6px";

                remove.style.cursor =
                    "pointer";


                remove.addEventListener(
                    "click",
                    async () => {

                        const friendship =
                            await getFriendship(
                                profile.id
                            );

                        if (
                            friendship
                        ) {

                            await removeFriend(
                                friendship.id
                            );

                            await renderFriendsPanel();
                        }
                    }
                );


                row.appendChild(
                    info
                );

                row.appendChild(
                    remove
                );


                panel.appendChild(
                    row
                );
            }
        );
    }


    panel.style.display =
        "block";
}


// ============================================================
// FRIENDS BUTTON
// ============================================================

function setupFriendsButton() {

    let button =
        document.getElementById(
            "friendsButton"
        );


    if (button) {
        return;
    }


    button =
        document.createElement(
            "button"
        );


    button.id =
        "friendsButton";


    button.type =
        "button";


    button.innerHTML =
        "👥 Friends";


    button.style.position =
        "fixed";

    button.style.bottom =
        "25px";

    button.style.right =
        "25px";

    button.style.zIndex =
        "9997";

    button.style.padding =
        "11px 16px";

    button.style.border =
        "none";

    button.style.borderRadius =
        "10px";

    button.style.cursor =
        "pointer";

    button.style.fontWeight =
        "600";

    button.style.background =
        "#5865f2";

    button.style.color =
        "white";

    button.style.boxShadow =
        "0 8px 25px rgba(0,0,0,0.3)";


    button.addEventListener(
        "click",
        async () => {

            await renderFriendsPanel();
        }
    );


    document.body.appendChild(
        button
    );
}


// ============================================================
// FRIEND SYSTEM INITIALIZATION
// ============================================================

function initializeFriendSystem() {

    setupFriendsButton();

    createFriendsPanel();

    console.log(
        "Friend system initialized."
    );
}