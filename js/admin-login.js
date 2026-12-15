const form = document.getElementById("adminLoginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const message = document.getElementById("loginMessage");


// Show / Hide Password
togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        togglePassword.innerHTML =
            '<i class="fa-regular fa-eye-slash"></i>';

    } else {

        passwordInput.type = "password";

        togglePassword.innerHTML =
            '<i class="fa-regular fa-eye"></i>';
    }

});


// Admin Login
form.addEventListener("submit", async function (e) {

    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value.trim();

    message.style.display = "block";
    message.style.color = "";
    message.textContent = "Logging in...";


    try {

        const response = await fetch(
            "http://localhost:5000/api/admin/login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );


        const data = await response.json();


        if (data.success) {

            message.style.color = "green";

            message.textContent =
                "Login successful! Opening dashboard...";


            localStorage.setItem(
                "admin",
                JSON.stringify(data.admin)
            );


            setTimeout(function () {

                window.location.href =
                    "admin-dashboard.html";

            }, 1000);


        } else {

            message.style.color = "red";

            message.textContent = data.message;

        }


    } catch (error) {

        console.error("Login Error:", error);

        message.style.color = "red";

        message.textContent =
            "Unable to connect to server.";
    }

});