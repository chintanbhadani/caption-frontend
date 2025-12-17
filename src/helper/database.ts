import mysqldump from 'mysqldump';
import fs from 'fs';
import { deleteObject, getDownloadURL, list, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from '../firebase/documentUpload';
import moment from 'moment';
import { logger } from './logger';

export const dumpSQL = async () => {
    if (!fs.existsSync('./database')) fs.mkdirSync('./database');

    await mysqldump({
        connection: {
            host: process.env.DB_HOST ?? '127.0.0.1',
            user: process.env.DB_USER ?? 'root',
            password: process.env.DB_PASSWORD ?? '',
            database: process.env.DB_NAME ?? 'staff_management',
        },
        dumpToFile: './database/dump.sql',
    });

    const file = fs.readFileSync('./database/dump.sql');

    const storageRef = ref(storage, `database-backup/dump___${moment().format('YYYY-MM-DD')}___.sql`);

    const snapshot = await uploadBytesResumable(storageRef, file, { contentType: 'application/sql' });

    const downloadURL = await getDownloadURL(snapshot.ref);

    if (downloadURL) {
        const refForOldFile = ref(storage, `database-backup`);
        const firstPage = await list(refForOldFile, { maxResults: 100 });

        if (firstPage.items.length > 2) {
            for (const fileItem of firstPage.items) {
                const towDayBefore = new Date();

                towDayBefore.setDate(towDayBefore.getDate() - 2);

                if (new Date(fileItem.fullPath.split('___')[1]) < towDayBefore) {
                    const deleteRef = ref(storage, fileItem.fullPath);
                    await deleteObject(deleteRef);

                    logger.error(`Error in deleteObject ,dumpSQL 1 ${deleteRef}`);
                }
            }
        }
    }
};
