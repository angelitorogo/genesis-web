import type {ArchivePerformanceModeArchfast3} from '../runtime/galaxy-catalog-worker-protocol-archfast3';
import type {KnownDiscovery} from '../../domain/discovery/known-discovery';
import type {GalaxyKnowledgeCatalogDataRequest,GalaxyKnowledgeCatalogDataResult} from './galaxy-knowledge-catalog.model';

export const ARCHFAST3_BATCH_PAGES=12;
export const ARCHFAST3_BASE_PAGE=100;
export class GalaxyArchiveReadArchfast3 {
  private readonly memo=new Map<string,Promise<unknown>>();
  constructor(readonly known:readonly KnownDiscovery[],readonly mode:ArchivePerformanceModeArchfast3='balanced'){}
  read<T>(id:string,loader:()=>T|Promise<T>):Promise<T>{
    const prior=this.memo.get(id);
    if(prior)return prior as Promise<T>;
    const task=Promise.resolve().then(loader);
    this.memo.set(id,task);
    void task.catch(()=>{if(this.memo.get(id)===task)this.memo.delete(id);});
    return task;
  }
}
/** Convert 12-page requests back to the original durable page coordinates. */
export function archiveBatchWindowArchfast3(firstPage:number):{page:number;pageSize:100|1200;pages:number}{
  if(!Number.isSafeInteger(firstPage)||firstPage<1)throw new RangeError('Página de Archivo inválida');
  return (firstPage-1)%ARCHFAST3_BATCH_PAGES===0
    ?{page:(firstPage-1)/ARCHFAST3_BATCH_PAGES+1,pageSize:1200,pages:ARCHFAST3_BATCH_PAGES}
    :{page:firstPage,pageSize:100,pages:1};
}
export function archiveBatchRequestArchfast3(request:GalaxyKnowledgeCatalogDataRequest,firstPage:number):GalaxyKnowledgeCatalogDataRequest{
  const {page,pageSize}=archiveBatchWindowArchfast3(firstPage);
  return {...request,scientificOnly:true,query:{...request.query,page,pageSize}};
}
export function archiveBatchBoundsArchfast3(firstPage:number,result:GalaxyKnowledgeCatalogDataResult):{totalPages:number;totalItems:number;lastPage:number}{
  if(result.kind!=='page')throw new Error('Catálogo científico no conectado');
  const {page,pageSize,pages}=archiveBatchWindowArchfast3(firstPage);
  const r=result.page,totalItems=r.totalItems;
  const totalPages=Math.max(1,Math.ceil(totalItems/ARCHFAST3_BASE_PAGE));
  if(!Number.isSafeInteger(totalItems)||totalItems<0||r.page!==page||r.pageSize!==pageSize||
    r.totalPages!==Math.max(1,Math.ceil(totalItems/pageSize))||firstPage>totalPages||
    r.items.length!==Math.min(pageSize,Math.max(0,totalItems-(firstPage-1)*ARCHFAST3_BASE_PAGE)))
    throw new Error('Paginación científica masiva incoherente');
  return {totalPages,totalItems,lastPage:Math.min(totalPages,firstPage+pages-1)};
}
