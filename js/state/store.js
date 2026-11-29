// Store - single source of truth for localStorage. W6-03 / W6-06
export class Store{
  constructor(key, fallback=[]){this.key=key; this.items=JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback));}
  save(){localStorage.setItem(this.key, JSON.stringify(this.items));}
  add(item){this.items.push(item); this.save();}
  remove(predicate){this.items=this.items.filter(i=>!predicate(i)); this.save();}
  all(){return this.items;}
}
