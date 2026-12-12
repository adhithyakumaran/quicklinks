export type FileRecord = {
 id:string; owner_id:string; name:string; mime_type:string; size_bytes:number; object_key:string;
 slug:string; created_at:string; expires_at:string|null; max_views:number|null; views:number;
 downloads:number; is_active:boolean; password_hash:string|null; allow_download:boolean;
};
