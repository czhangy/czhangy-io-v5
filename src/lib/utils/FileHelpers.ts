import { CreateFileParams, FileEntry } from '@/lib/static/types';
import type { Files } from '@/prisma/generated/client';

export default class FileHelpers {
    // -------------------------------------------------------------------------
    // PUBLIC
    // -------------------------------------------------------------------------

    static create = async (params: CreateFileParams): Promise<void> => {
        const res = await fetch('/api/files', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params),
        });
        if (!res.ok) {
            const data = (await res.json().catch(() => ({}))) as {
                error?: string;
            };
            throw new Error(data.error ?? 'Failed to publish file.');
        }
    };

    static update = async (
        id: number,
        params: CreateFileParams
    ): Promise<void> => {
        const res = await fetch(`/api/files/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params),
        });
        if (!res.ok) {
            const data = (await res.json().catch(() => ({}))) as {
                error?: string;
            };
            throw new Error(data.error ?? 'Failed to save file.');
        }
    };

    static delete = async (id: number): Promise<boolean> => {
        const res = await fetch(`/api/files/${id}`, { method: 'DELETE' });
        return res.ok;
    };

    static saveDraft = async (params: CreateFileParams): Promise<void> => {
        await fetch('/api/files/draft', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params),
        });
    };

    static deleteDraft = async (): Promise<void> => {
        await fetch('/api/files/draft', { method: 'DELETE' });
    };

    static fromRecord = (record: Files): FileEntry => ({
        id: record.id,
        slug: record.slug,
        title: record.title,
        tags: record.tags,
        body: record.body,
        createdAt: record.createdAt.toISOString(),
        updatedAt: record.updatedAt.toISOString(),
    });

    static slugify = (title: string): string => {
        return title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    };
}
