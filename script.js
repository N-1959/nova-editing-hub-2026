
document.addEventListener("DOMContentLoaded", async () => {

    // =========================================
    // NOVA SUPABASE CONNECTION
    // =========================================

    const SUPABASE_URL = "https://lrlqqjtentgatywltogk.supabase.co";

    // Replace this placeholder with the NEW project's publishable key.
    const SUPABASE_PUBLISHABLE_KEY = "PASTE_NEW_PROJECT_PUBLISHABLE_KEY_HERE";

    let supabaseClient = null;

    if (window.supabase?.createClient) {
        try {
            supabaseClient = window.supabase.createClient(
                SUPABASE_URL,
                SUPABASE_PUBLISHABLE_KEY
            );
        } catch (error) {
            console.error("NOVA Supabase initialization error:", error);
        }
    } else {
        console.error("Supabase library failed to load.");
    }

    // =========================================
    // NOVA ELEMENTS
    // =========================================

    const home = document.getElementById("novaHome");
    const iframe = document.getElementById("novaContent");

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    const searchToggle = document.getElementById("searchToggle");
    const searchPanel = document.getElementById("searchPanel");
    const searchInput = document.getElementById("siteSearch");

    const modalBackdrop = document.getElementById("modalBackdrop");
    const modalTitle = document.getElementById("modalTitle");
    const authMessage = document.getElementById("authMessage");

    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");
    const accountPanel = document.getElementById("accountPanel");

    const accountEmail = document.getElementById("accountEmail");
    const logoutButton = document.getElementById("logoutButton");

    const toast = document.getElementById("toast");

    let currentUser = null;

    // =========================================
    // TOAST NOTIFICATIONS
    // =========================================

    function showToast(message) {
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(showToast.timer);

        showToast.timer = setTimeout(() => {
            toast.classList.remove("show");
        }, 3500);
    }

    // =========================================
    // NAVIGATION
    // =========================================

    const pages = {
        clips: "clips.html",
        resources: "resources.html",
        tutorials: "tutorials.html",
        community: "community.html",
        support: "support.html"
    };

    function setActivePage(page) {
        document.querySelectorAll(".nav-link[data-page]").forEach(link => {
            link.classList.toggle("active", link.dataset.page === page);
        });
    }

    function closeMobileMenu() {
        mainNav?.classList.remove("open");
        menuToggle?.setAttribute("aria-expanded", "false");
    }

    function showNovaHome(updateHistory = true) {
        if (!home || !iframe) return;

        iframe.hidden = true;
        home.hidden = false;

        setActivePage("home");
        closeMobileMenu();

        if (updateHistory) {
            history.pushState({ page: "home" }, "", "#home");
        }
    }

    function showNovaPage(url, page, updateHistory = true) {
        if (!home || !iframe) return;
        if (!pages[page] || pages[page] !== url) return;

        home.hidden = true;
        iframe.hidden = false;

        if (iframe.dataset.currentPage !== url) {
            iframe.dataset.currentPage = url;
            iframe.src = url;
        }

        setActivePage(page);
        closeMobileMenu();

        if (updateHistory) {
            history.pushState({ page, url }, "", "#" + page);
        }
    }

    window.showNovaHome = showNovaHome;
    window.showNovaPage = showNovaPage;

    document.querySelectorAll("[data-page]").forEach(link => {
        link.addEventListener("click", event => {
            const page = link.dataset.page;

            if (page === "home" || pages[page]) {
                event.preventDefault();

                if (page === "home") {
                    showNovaHome();
                } else {
                    showNovaPage(pages[page], page);
                }
            }
        });
    });

    function restorePageFromHash() {
        const page = location.hash.replace("#", "");

        if (page === "home") {
            showNovaHome(false);
        } else if (pages[page]) {
            showNovaPage(pages[page], page, false);
        } else if (home && iframe) {
            showNovaHome(false);
        }
    }

    window.addEventListener("popstate", restorePageFromHash);

    restorePageFromHash();

    // =========================================
    // MOBILE MENU
    // =========================================

    menuToggle?.addEventListener("click", () => {
        const isOpen = mainNav?.classList.toggle("open") ?? false;

        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // =========================================
    // SEARCH
    // =========================================

    searchToggle?.addEventListener("click", () => {
        searchPanel?.classList.toggle("open");

        if (searchPanel?.classList.contains("open")) {
            searchInput?.focus();
        }
    });

    searchInput?.addEventListener("keydown", event => {
        if (event.key === "Enter" && searchInput.value.trim()) {
            showToast("Search is not connected yet.");
        }
    });

    // =========================================
    // AUTHENTICATION ELEMENTS
    // =========================================

    const registerUsername = document.getElementById("registerUsername");
    const registerEmail = document.getElementById("registerEmail");
    const registerPassword = document.getElementById("registerPassword");
    const confirmPassword = document.getElementById("confirmPassword");

    const loginEmail = document.getElementById("loginEmail");
    const loginPassword = document.getElementById("loginPassword");

    const registerSubmit = document.getElementById("registerSubmit");
    const loginSubmit = document.getElementById("loginSubmit");

    const showLoginButton = document.getElementById("showLogin");
    const showRegisterButton = document.getElementById("showRegister");

    const showRegisterPassword = document.getElementById("showRegisterPassword");
    const showLoginPassword = document.getElementById("showLoginPassword");

    const loginHeaderButton = document.querySelector('[data-modal="login"]');
    const registerHeaderButton = document.querySelector('[data-modal="register"]');

    // =========================================
    // AUTHENTICATION MODAL
    // =========================================

    function showRegisterForm() {
        if (!registerForm || !loginForm || !accountPanel) return;

        registerForm.hidden = false;
        loginForm.hidden = true;
        accountPanel.hidden = true;

        if (modalTitle) modalTitle.textContent = "JOIN NOVA";
        if (authMessage) authMessage.textContent = "Create your NOVA member account.";
    }

    function showLoginForm() {
        if (!registerForm || !loginForm || !accountPanel) return;

        registerForm.hidden = true;
        loginForm.hidden = false;
        accountPanel.hidden = true;

        if (modalTitle) modalTitle.textContent = "WELCOME BACK";
        if (authMessage) authMessage.textContent = "Login to your NOVA account.";
    }

    function showAccountPanel() {
        if (!registerForm || !loginForm || !accountPanel) return;

        registerForm.hidden = true;
        loginForm.hidden = true;
        accountPanel.hidden = false;

        if (modalTitle) modalTitle.textContent = "NOVA MEMBER";
        if (authMessage) authMessage.textContent = "You are signed in.";

        if (accountEmail) {
            accountEmail.textContent = currentUser?.email || "";
        }
    }

    function openAuthModal(type) {
        if (!modalBackdrop) return;

        modalBackdrop.hidden = false;

        if (currentUser || type === "account") {
            showAccountPanel();
        } else if (type === "login") {
            showLoginForm();
        } else {
            showRegisterForm();
        }
    }

    function closeModal() {
        if (modalBackdrop) {
            modalBackdrop.hidden = true;
        }
    }

    showLoginButton?.addEventListener("click", showLoginForm);
    showRegisterButton?.addEventListener("click", showRegisterForm);

    document.querySelectorAll("[data-modal]").forEach(button => {
        button.addEventListener("click", () => {
            openAuthModal(button.dataset.modal);
        });
    });

    document.getElementById("modalClose")
        ?.addEventListener("click", closeModal);

    modalBackdrop?.addEventListener("click", event => {
        if (event.target === modalBackdrop) {
            closeModal();
        }
    });

    // =========================================
    // PASSWORD VISIBILITY
    // =========================================

    showRegisterPassword?.addEventListener("change", () => {
        const type = showRegisterPassword.checked ? "text" : "password";

        if (registerPassword) registerPassword.type = type;
        if (confirmPassword) confirmPassword.type = type;
    });

    showLoginPassword?.addEventListener("change", () => {
        if (loginPassword) {
            loginPassword.type = showLoginPassword.checked ? "text" : "password";
        }
    });

    // =========================================
    // REGISTRATION
    // =========================================

    registerForm?.addEventListener("submit", async event => {
        event.preventDefault();

        if (!supabaseClient) {
            showToast("Connection unavailable. Please try again later.");
            return;
        }

        const username = registerUsername?.value.trim() || "";
        const email = registerEmail?.value.trim() || "";
        const password = registerPassword?.value || "";
        const confirmation = confirmPassword?.value || "";

        if (username.length < 3 || username.length > 24) {
            showToast("Username must be 3–24 characters.");
            return;
        }

        if (!/^[a-zA-Z0-9_.]+$/.test(username)) {
            showToast("Use letters, numbers, dots or underscores in your username.");
            return;
        }

        if (!email) {
            showToast("Please enter your email address.");
            return;
        }

        if (password.length < 8) {
            showToast("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmation) {
            showToast("Your passwords do not match.");
            return;
        }

        if (registerSubmit) {
            registerSubmit.disabled = true;
            registerSubmit.textContent = "Creating account...";
        }

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        username: username
                    },
                    emailRedirectTo: window.location.origin + window.location.pathname
                }
            });

            if (error) throw error;

            registerForm.reset();

            if (data.session) {
                currentUser = data.user;
                updateHeaderAccount();
                showToast("Welcome to NOVA! Your account is ready.");
                closeModal();
            } else {
                showLoginForm();

                if (authMessage) {
                    authMessage.textContent =
                        "Registration received. Check your email for the verification link before logging in.";
                }

                showToast("Check your email to verify your account.");
            }

        } catch (error) {
            console.error("NOVA registration error:", error);
            showToast(error.message || "Registration failed. Please try again.");
        } finally {
            if (registerSubmit) {
                registerSubmit.disabled = false;
                registerSubmit.textContent = "Create Account";
            }
        }
    });

    // =========================================
    // LOGIN
    // =========================================

    loginForm?.addEventListener("submit", async event => {
        event.preventDefault();

        if (!supabaseClient) {
            showToast("Connection unavailable. Please try again later.");
            return;
        }

        const email = loginEmail?.value.trim() || "";
        const password = loginPassword?.value || "";

        if (!email || !password) {
            showToast("Enter your email and password.");
            return;
        }

        if (loginSubmit) {
            loginSubmit.disabled = true;
            loginSubmit.textContent = "Logging in...";
        }

        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            currentUser = data.user;
            loginForm.reset();

            updateHeaderAccount();
            showToast("Welcome back to NOVA.");
            closeModal();

        } catch (error) {
            console.error("NOVA login error:", error);
            showToast(error.message || "Login failed. Check your details.");
        } finally {
            if (loginSubmit) {
                loginSubmit.disabled = false;
                loginSubmit.textContent = "Login";
            }
        }
    });

    // =========================================
    // LOGOUT
    // =========================================

    logoutButton?.addEventListener("click", async () => {
        if (!supabaseClient) {
            showToast("Connection unavailable.");
            return;
        }

        logoutButton.disabled = true;
        logoutButton.textContent = "Logging out...";

        try {
            const { error } = await supabaseClient.auth.signOut();

            if (error) throw error;

            currentUser = null;
            updateHeaderAccount();

            closeModal();
            showToast("You have logged out.");

        } catch (error) {
            console.error("NOVA logout error:", error);
            showToast(error.message || "Could not log out. Please try again.");
        } finally {
            logoutButton.disabled = false;
            logoutButton.textContent = "Logout";
        }
    });

    // =========================================
    // HEADER ACCOUNT STATE
    // =========================================

    function updateHeaderAccount() {
        if (currentUser) {
            if (loginHeaderButton) {
                loginHeaderButton.hidden = true;
            }

            if (registerHeaderButton) {
                registerHeaderButton.textContent = "♟ Account";
                registerHeaderButton.dataset.modal = "account";
            }
        } else {
            if (loginHeaderButton) {
                loginHeaderButton.hidden = false;
            }

            if (registerHeaderButton) {
                registerHeaderButton.textContent = "♟ Register";
                registerHeaderButton.dataset.modal = "register";
            }
        }
    }

    // =========================================
    // SESSION AND ACCOUNT STATE
    // =========================================

    if (supabaseClient) {
        try {
            const { data, error } =
                await supabaseClient.auth.getSession();

            if (error) throw error;

            currentUser = data?.session?.user || null;
            updateHeaderAccount();

            supabaseClient.auth.onAuthStateChange((_event, session) => {
                currentUser = session?.user || null;
                updateHeaderAccount();

                if (modalBackdrop && !modalBackdrop.hidden && currentUser) {
                    showAccountPanel();
                }
            });

        } catch (error) {
            console.error("NOVA session error:", error);
            updateHeaderAccount();
        }
    } else {
        updateHeaderAccount();
    }

    // =========================================
    // NOVA MP4 TRAILER
    // =========================================

    const trailerButton = document.getElementById("trailerButton");
    const trailerBackdrop = document.getElementById("trailerBackdrop");
    const trailerClose = document.getElementById("trailerClose");
    const novaTrailer = document.getElementById("novaTrailer");

    function openTrailer() {
        if (!trailerBackdrop || !novaTrailer) {
            console.error("NOVA trailer elements were not found.");
            showToast("Trailer player could not be found.");
            return;
        }

        trailerBackdrop.hidden = false;
        novaTrailer.load();

        const playRequest = novaTrailer.play();

        if (playRequest !== undefined) {
            playRequest.catch(error => {
                console.error("NOVA trailer playback error:", error);
                showToast("Trailer could not play. Check the MP4 file.");
            });
        }
    }

    function closeTrailer() {
        if (!trailerBackdrop || !novaTrailer) return;

        novaTrailer.pause();

        if (novaTrailer.readyState > 0) {
            novaTrailer.currentTime = 0;
        }

        trailerBackdrop.hidden = true;
    }

    trailerButton?.addEventListener("click", openTrailer);
    trailerClose?.addEventListener("click", closeTrailer);

    trailerBackdrop?.addEventListener("click", event => {
        if (event.target === trailerBackdrop) {
            closeTrailer();
        }
    });

    // =========================================
    // ESCAPE KEY
    // =========================================

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeModal();
            closeTrailer();
            closeMobileMenu();
        }
    });

});

