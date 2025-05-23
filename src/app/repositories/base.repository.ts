export default interface BaseRepository<T> {
	getAllRecords(item: T): Promise<T[]>;
	// getRecordById(id: string): Promise<T>;
	// deleteRecordById(id: string): Promise<boolean>;
	create(item: T): Promise<boolean>;
	// update(id: string, item: T): Promise<boolean>;
	// activate(id: string): Promise<boolean>;
	// deactivate(id: string): Promise<boolean>;
}
