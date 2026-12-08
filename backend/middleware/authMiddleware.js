const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {
        let token;


        //console.log("Authorization:", req.headers.authorization);
        console.log("Cookies:", req.cookies);

        
        //const authHeader = req.headers.authorization;

        

        if (!token && req.cookies?.accessToken) {
            token = req.cookies.accessToken;
        }

        if (!token) {
            return res.status(401).json({
                message: "No token provided"
            });
        }

        
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        //console.log("DECODED:", decoded);

        
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = authMiddleware;