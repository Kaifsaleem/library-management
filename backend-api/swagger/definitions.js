/**
 * @swagger
 * components:
 *  schemas:
 *    User:
 *      type: object
 *      properties:
 *        userId:
 *          type: integer
 *          description: Auto-incremented integer user ID
 *        isActive:
 *          type: boolean
 *          default: true
 *          description: Whether the user account is active
 *        role:
 *          type: string
 *          enum: [user, admin]
 *          default: user
 *          description: User role
 *        createdAt:
 *          type: string
 *          format: date-time
 *          description: Account creation timestamp
 *      example:
 *        userId: 1
 *        isActive: true
 *        role: admin
 *        createdAt: "2024-01-01T00:00:00.000Z"
 *
 *    Product:
 *      type: object
 *      required:
 *        - name
 *        - authorName
 *        - category
 *        - cost
 *        - procurementDate
 *      properties:
 *        productId:
 *          type: integer
 *          description: Auto-incremented integer product ID
 *        name:
 *          type: string
 *          description: Name / title of the book or movie
 *        authorName:
 *          type: string
 *          description: Author (book) or director (movie)
 *        category:
 *          type: string
 *          description: Genre or category
 *        status:
 *          type: string
 *          enum: [Available, Issued, Lost]
 *          default: Available
 *        cost:
 *          type: number
 *          description: Cost in INR
 *        procurementDate:
 *          type: string
 *          format: date
 *          description: Date the item was procured
 *        isBook:
 *          type: boolean
 *          default: false
 *        isMovie:
 *          type: boolean
 *          default: false
 *      example:
 *        productId: 1
 *        name: "The Great Gatsby"
 *        authorName: "F. Scott Fitzgerald"
 *        category: "Fiction"
 *        status: "Available"
 *        cost: 299
 *        procurementDate: "2024-01-15"
 *        isBook: true
 *        isMovie: false
 *
 *    Membership:
 *      type: object
 *      required:
 *        - memberName
 *        - contactNumber
 *        - contactAddress
 *        - aadharCardNo
 *        - startDate
 *        - endDate
 *      properties:
 *        membershipId:
 *          type: integer
 *          description: Auto-incremented integer membership ID
 *        memberName:
 *          type: string
 *        contactNumber:
 *          type: string
 *          description: 10-digit mobile number
 *        contactAddress:
 *          type: string
 *        aadharCardNo:
 *          type: string
 *          description: 12-digit Aadhar card number (unique)
 *        startDate:
 *          type: string
 *          format: date
 *        endDate:
 *          type: string
 *          format: date
 *        status:
 *          type: string
 *          enum: [Active, Inactive]
 *          default: Active
 *        amountPending:
 *          type: number
 *          default: 0
 *          description: Outstanding fine amount
 *      example:
 *        membershipId: 1
 *        memberName: "Rahul Sharma"
 *        contactNumber: "9876543210"
 *        contactAddress: "123, MG Road, Mumbai - 400001"
 *        aadharCardNo: "123456789012"
 *        startDate: "2024-01-01"
 *        endDate: "2025-01-01"
 *        status: "Active"
 *        amountPending: 0
 *
 *    Issue:
 *      type: object
 *      required:
 *        - membershipId
 *        - productId
 *      properties:
 *        issueId:
 *          type: integer
 *          description: Auto-incremented integer issue ID
 *        membershipId:
 *          type: integer
 *          description: ID of the membership holder
 *        productId:
 *          type: integer
 *          description: ID of the product being issued
 *        status:
 *          type: string
 *          enum: [Pending, Active, Returned, Rejected]
 *          default: Pending
 *        requestDate:
 *          type: string
 *          format: date-time
 *          description: When the issue request was created
 *        issueDate:
 *          type: string
 *          format: date-time
 *          description: When the book was physically issued (set on approval)
 *        dueDate:
 *          type: string
 *          format: date-time
 *          description: Expected return date (set by admin on approval)
 *        returnDate:
 *          type: string
 *          format: date-time
 *          description: Actual return date (set on return action)
 *        finePerDay:
 *          type: number
 *          default: 5
 *          description: Fine rate in INR per overdue day
 *        fineAmount:
 *          type: number
 *          default: 0
 *          description: Total fine calculated on return
 *        finePaid:
 *          type: boolean
 *          default: false
 *          description: Whether the fine has been collected
 *        issuedBy:
 *          type: integer
 *          description: userId of the admin who approved
 *        remarks:
 *          type: string
 *          description: Optional notes (e.g. rejection reason)
 *        isOverdue:
 *          type: boolean
 *          description: Virtual — true if Active and past dueDate
 *      example:
 *        issueId: 1
 *        membershipId: 1
 *        productId: 3
 *        status: Active
 *        requestDate: "2024-04-01T09:00:00.000Z"
 *        issueDate: "2024-04-02T10:00:00.000Z"
 *        dueDate: "2024-04-16T10:00:00.000Z"
 *        returnDate: null
 *        finePerDay: 5
 *        fineAmount: 0
 *        finePaid: false
 *        issuedBy: 1
 *        isOverdue: false
 *
 *    Error:
 *      type: object
 *      properties:
 *        status:
 *          type: string
 *          enum: [fail, error]
 *        message:
 *          type: string
 *      example:
 *        status: fail
 *        message: Resource not found
 *
 *  responses:
 *    Unauthorized:
 *      description: Authentication information is missing or invalid
 *      content:
 *        application/json:
 *          schema:
 *            $ref: '#/components/schemas/Error'
 *          example:
 *            status: fail
 *            message: You are not logged in. Please log in to get access
 *
 *    Forbidden:
 *      description: Not enough permissions to access the resource
 *      content:
 *        application/json:
 *          schema:
 *            $ref: '#/components/schemas/Error'
 *          example:
 *            status: fail
 *            message: You do not have permission to perform this action
 *
 *    NotFound:
 *      description: The specified resource was not found
 *      content:
 *        application/json:
 *          schema:
 *            $ref: '#/components/schemas/Error'
 *          example:
 *            status: fail
 *            message: Resource not found
 *
 *    ValidationError:
 *      description: Request validation error
 *      content:
 *        application/json:
 *          schema:
 *            $ref: '#/components/schemas/Error'
 *          example:
 *            status: fail
 *            message: Validation error
 */
