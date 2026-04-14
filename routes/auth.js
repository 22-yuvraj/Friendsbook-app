let express = require("express"),
    route = express.Router(),
    user = require('../models/user'),
    passport = require('passport'),
    middleWare = require("../middleware")

//DEFAULT ROUTE
route.get("/", (req, res) => {
    if (req.isAuthenticated()) return res.redirect("/posts");
    res.redirect("/login")
})

//CHAT ROUTE
route.get("/chats",middleWare.isLoggedIn,(req,res)=>{
    res.render("chats/chats",{user:req.user})
})

//REGISTER ROUTES
route.get("/register", (req, res) => {
    res.render("auth/register")
})

route.post("/register", (req, res) => {
    user.register(new user({
        username: req.body.username
    }), req.body.password, (err, user) => {
        if (err) {
            console.log(err)
            req.flash('error', err.message)
            res.redirect("/register")
        } else {
            passport.authenticate("local")(req, res, () => {
                req.flash('success', 'Welcome ' + user.username + " to Friendsbook")
                res.redirect('/posts')
            })
        }
    })
})

//LOGIN ROUTES
route.get("/login", (req, res) => {
    if (req.isAuthenticated()) return res.redirect("/posts");
    res.render("auth/login")
})
route.post("/login", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
        if (err) return next(err);
        if (!user) return res.redirect("/login");
        req.logIn(user, (err) => {
            if (err) return next(err);
            req.session.save((err) => {
                if (err) return next(err);
                res.redirect("/posts");
            });
        });
    })(req, res, next);
})

//LOGOUT ROUTES
route.get("/logout", (req, res) => {
    req.logOut()
    req.flash("success", "Successfully logged out!")
    res.redirect("/login")
})


module.exports = route