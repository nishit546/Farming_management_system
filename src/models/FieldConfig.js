
import mongoose from 'mongoose';

const FieldConfigSchema = new mongoose.Schema({
    label: {
        type: String,
        required: true,
    },
    name: {
        type: String, // camelCase key for storage
        required: true,
        unique: true,
    },
    type: {
        type: String,
        enum: ['text', 'number', 'date', 'select'],
        required: true,
    },
    options: {
        type: [String], // Only for 'select' type
    },
    required: {
        type: Boolean,
        default: false,
    },
    order: {
        type: Number,
        default: 0,
    },
    isActive: {
        type: Boolean,
        default: true,
    }
});

export default mongoose.models.FieldConfig || mongoose.model('FieldConfig', FieldConfigSchema);
