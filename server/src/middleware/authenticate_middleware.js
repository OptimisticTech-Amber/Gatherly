import jwt from 'jsonwebtoken'

export const Authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        // Check whether the Authorization header exists
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }
        // Extract the token after Bearer
        const token = authHeader.split(" ")[1]

        // verify the JWT 

        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        // attach the authenticated organization details to the req object

        req.user = {
            organizationId: decoded.organizationId,
            email: decoded.organizationEmail,
        };
        next()
    }
    catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired access token",
        });
    }
}