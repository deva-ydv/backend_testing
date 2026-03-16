const Router = require('express')
const { userRegister, userLogin, userProfile } = require('../controllers/userController')
const authMiddleware = require('../middlewares/auth')

const router = Router()

router.post('/register',userRegister)
router.post('/login', userLogin)
router.get('/user',authMiddleware,userProfile)

module.exports = router