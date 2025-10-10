const Router = require("express");
const router = new Router();
const authController = require('./authController');




router.post("/registration", authController.registration);

router.post("/login", authController.login);

router.post('/getUser', authController.getUser);

router.post('/reset-password', authController.resetPassword);

router.get('/getUserByToken', authController.getUserByToken);


module.exports = router;