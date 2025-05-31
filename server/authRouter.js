const Router = require("express");
const router = new Router();
const authController = require('./authController');




router.post("/registrationServer", authController.registration);

router.post("/loginServer", authController.login);

router.post('/getUser', authController.getUser);

router.post('/reset-password', authController.resetPassword);

router.get('/getUserByToken', authController.getUserByToken);


module.exports = router;