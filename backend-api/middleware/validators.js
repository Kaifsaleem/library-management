/**
 * Validates link input for create and update operations
 */
const validateLink = (req, res, next) => {
    const { url, title } = req.body;
    const errors = {};

    if (req.method === 'PATCH') {
        if (!url && !title) return next();

        if (url) {
            try { new URL(url); } catch (e) { errors.url = 'Please provide a valid URL'; }
        }
        if (title && title.length < 3) {
            errors.title = 'Title must be at least 3 characters long';
        }
    } else {
        if (!url) {
            errors.url = 'URL is required';
        } else {
            try { new URL(url); } catch (e) { errors.url = 'Please provide a valid URL'; }
        }
        if (!title) {
            errors.title = 'Title is required';
        } else if (title.length < 3) {
            errors.title = 'Title must be at least 3 characters long';
        }
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ status: 'fail', message: 'Validation error', errors });
    }
    next();
};

const validateLinkId = (req, res, next) => {
    const id = req.body.linkId;
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        return res.status(400).json({ status: 'fail', message: 'Invalid ID format' });
    }
    next();
};

/**
 * Validates MongoDB ObjectId in route params
 */
function validateMongoId(req, res, next) {
    const id = req.params.id;
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        return res.status(400).json({ status: 'fail', message: 'Invalid ID format' });
    }
    next();
}

/**
 * Validates user signup — only requires password
 */
const validateSignup = (req, res, next) => {
    const { name, password } = req.body;
    const errors = {};

    if (!name) {
        errors.name = 'Name is required';
    } else if (name.length < 3) {
        errors.name = 'Name must be at least 3 characters long';
    }

    if (!password) {
        errors.password = 'Password is required';
    } else if (password.length < 8) {
        errors.password = 'Password must be at least 8 characters long';
    }

    next();
};

/**
 * Validates user login — userId (integer) + password
 */
const validateLogin = (req, res, next) => {
    const { userId, password } = req.body;
    const errors = {};

    if (userId === undefined || userId === null || userId === '') {
        errors.userId = 'userId is required';
    } else if (!Number.isInteger(Number(userId))) {
        errors.userId = 'userId must be an integer';
    }

    if (!password) {
        errors.password = 'Password is required';
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ status: 'fail', message: 'Validation error', errors });
    }
    next();
};

/**
 * Validates admin user update — allows only isActive and role fields
 */
const validateUserUpdate = (req, res, next) => {
    const { isActive, role } = req.body;
    const errors = {};

    if (isActive !== undefined && typeof isActive !== 'boolean') {
        errors.isActive = 'isActive must be a boolean';
    }

    if (role !== undefined && !['user', 'admin'].includes(role)) {
        errors.role = "role must be either 'user' or 'admin'";
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ status: 'fail', message: 'Validation error', errors });
    }
    next();
};

/**
 * Validates product creation — name, authorName, category, cost, procurementDate are required;
 * exactly one of isBook or isMovie must be true.
 */
const validateProduct = (req, res, next) => {
    const { name, authorName, category, cost, procurementDate, isBook, isMovie } = req.body;
    const errors = {};

    if (!name || name.trim().length < 1) errors.name = 'Product name is required';
    if (!authorName || authorName.trim().length < 1) errors.authorName = 'Author/director name is required';
    if (!category || category.trim().length < 1) errors.category = 'Category is required';

    if (cost === undefined || cost === null) {
        errors.cost = 'Cost is required';
    } else if (isNaN(Number(cost)) || Number(cost) < 0) {
        errors.cost = 'Cost must be a non-negative number';
    }

    if (!procurementDate) {
        errors.procurementDate = 'Procurement date is required';
    } else if (isNaN(Date.parse(procurementDate))) {
        errors.procurementDate = 'Please provide a valid procurement date';
    }

    // isBook / isMovie mutual exclusivity is enforced in the controller
    if (isBook === undefined && isMovie === undefined) {
        errors.type = 'Please specify isBook or isMovie (must be exactly one of them)';
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ status: 'fail', message: 'Validation error', errors });
    }
    next();
};

/**
 * Validates membership creation — all required fields checked.
 */
const validateMembership = (req, res, next) => {
    console.log(req.body);
    const { memberName, contactNumber, contactAddress, aadharCardNo, startDate, endDate } = req.body;
    const errors = {};

    if (!memberName || memberName.trim().length < 2) errors.memberName = 'Member name is required (min 2 chars)';
    if (!contactAddress || contactAddress.trim().length < 5) errors.contactAddress = 'Contact address is required';

    if (!contactNumber) {
        errors.contactNumber = 'Contact number is required';
    } else if (!/^[0-9]{10}$/.test(contactNumber)) {
        errors.contactNumber = 'Contact number must be exactly 10 digits';
    }

    if (!aadharCardNo) {
        errors.aadharCardNo = 'Aadhar card number is required';
    } else if (!/^[0-9]{12}$/.test(aadharCardNo)) {
        errors.aadharCardNo = 'Aadhar card number must be exactly 12 digits';
    }

    if (!startDate) {
        errors.startDate = 'Start date is required';
    } else if (isNaN(Date.parse(startDate))) {
        errors.startDate = 'Please provide a valid start date';
    }

    if (!endDate) {
        errors.endDate = 'End date is required';
    } else if (isNaN(Date.parse(endDate))) {
        errors.endDate = 'Please provide a valid end date';
    }
    console.log(errors)
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ status: 'fail', message: 'Validation error', errors });
    }
    next();
};

module.exports = {
    validateLink,
    validateLinkId,
    validateMongoId,
    validateSignup,
    validateLogin,
    validateUserUpdate,
    validateProduct,
    validateMembership,
};
