const requireRole = (requiredRole) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.redirect('/login');
        }

        if (req.user.role !== requiredRole) {
            return res.status(403).send('Forbidden: Login as admin to Access this....');
        }

        next();
    };
};

export default requireRole;
