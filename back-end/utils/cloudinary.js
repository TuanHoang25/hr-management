import cloudinary from '../config/cloudinary.js';
import { Readable } from 'stream';

// Hàm upload file lên Cloudinary
export const uploadToCloudinary = (file, folder) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: folder,
                resource_type: 'auto',
                quality: 'auto', // Tự động tối ưu chất lượng
                fetch_format: 'auto', // Tự động chọn định dạng tốt nhất
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        const stream = Readable.from(file.buffer);
        stream.pipe(uploadStream);
    });
};

// Hàm xóa file từ Cloudinary
export const removeFromCloudinary = async (publicId) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId);
        return result;
    } catch (error) {
        throw new Error('Lỗi khi xóa file từ Cloudinary');
    }
}; 