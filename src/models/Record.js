
import mongoose from 'mongoose';

const RecordSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    cropName: {
        type: String,
        required: [true, 'Please provide a crop name'],
    },
    plantingDate: {
        type: Date,
        required: [true, 'Please provide a planting date'],
    },
    fieldId: {
        type: String,
        required: [true, 'Please provide a Field ID or Plot Number'],
    },
    growthStage: {
        type: String,
        // e.g., Seeding, Vegetative, Flowering, Harvest
    },
    notes: {
        type: String,
    },
    imageUrl: {
        type: String,
        // URL or Base64 string
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending',
    },
    adminComments: {
        type: String,
    },
    dynamicData: {
        type: Map,
        of: String,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.models.Record || mongoose.model('Record', RecordSchema);
