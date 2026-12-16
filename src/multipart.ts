import { randomBytes } from 'crypto';
import type { UploadFile } from './generated';

/** Repeated parts preserve the files/images keys expected by the Marketplace API. */
export function encodeMultipart(fields: unknown): { data: Buffer; contentType: string } {
    if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
        throw new TypeError('Multipart gövdesi bir nesne olmalıdır.');
    }
    const boundary = 'TrendyolSDK-' + randomBytes(20).toString('hex');
    const chunks: Buffer[] = [];
    const write = (s: string) => chunks.push(Buffer.from(s, 'utf8'));
    for (const [name, field] of Object.entries(fields)) {
        if (!/^[a-zA-Z0-9_-]+$/.test(name)) throw new TypeError('Geçersiz form alanı');
        for (const value of Array.isArray(field) ? field : [field]) {
            if (value == null) continue;
            write(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"`);
            if (typeof value === 'object') {
                const file = value as UploadFile;
                if (!(file.data instanceof Uint8Array) || !file.data.byteLength ||
                    !file.filename || /["\r\n\\/]/.test(file.filename) ||
                    !/^[\w.+-]+\/[\w.+-]+$/.test(file.contentType)) {
                    throw new TypeError('Geçersiz dosya, dosya adı veya MIME türü');
                }
                write(`; filename="${file.filename}"\r\nContent-Type: ${file.contentType}\r\n\r\n`);
                chunks.push(Buffer.from(file.data.buffer, file.data.byteOffset, file.data.byteLength));
            } else {
                write('\r\n\r\n' + String(value));
            }
            write('\r\n');
        }
    }
    write(`--${boundary}--\r\n`);
    return { data: Buffer.concat(chunks), contentType: 'multipart/form-data; boundary=' + boundary };
}
