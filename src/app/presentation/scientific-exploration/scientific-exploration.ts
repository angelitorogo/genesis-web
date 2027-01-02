import {ChangeDetectionStrategy,Component,computed,inject,signal,OnInit} from '@angular/core';
import {RouterLink} from '@angular/router';
import {GenesisScreen} from '../../ui/layout/genesis-screen/genesis-screen';
import {GenesisFieldInfo} from '../../ui/components/genesis-field-info/genesis-field-info';
import {UNIVERSAL_ARCHIVE_CATEGORIES_38BIS} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import {MILESTONE_DEFINITIONS,type MilestoneCategory} from './scientific-milestones-4113-hf1.model';
import {milestoneDisplayHF2} from './scientific-milestones-4113-hf2.display';
import {milestoneComparisonHF3} from './scientific-milestones-4113-hf3.references';
import {milestoneStatusHF4,milestoneCoverageIncompleteHF4} from './scientific-milestones-4113-hf4.status';
import {ScientificMilestonesService} from './scientific-milestones-4113-hf1.service';
import type {StoredMilestone} from './scientific-milestones-4113-hf1.store';

@Component({selector:'app-scientific-exploration',standalone:true,imports:[RouterLink,GenesisScreen,GenesisFieldInfo],
  templateUrl:'./scientific-exploration.html',styleUrl:'./scientific-exploration.scss',changeDetection:ChangeDetectionStrategy.OnPush})
export class ScientificExploration implements OnInit {
  readonly service=inject(ScientificMilestonesService);
  readonly category=signal<MilestoneCategory>('galaxies');
  readonly categories=UNIVERSAL_ARCHIVE_CATEGORIES_38BIS.filter(c=>MILESTONE_DEFINITIONS.some(d=>d.category===c.id))
    .map(c=>({...c,label:c.id==='tno'?'Transneptunianos':c.id==='captured'?'Cuerpos capturados':c.label}));
  readonly definitions=MILESTONE_DEFINITIONS;
  readonly recordCards=computed(()=>{
    const indexed=new Map(this.service.records().map(r=>[r.definitionId,r]));
    return this.definitions.filter(d=>d.category===this.category()).map(d=>{
      const winner=indexed.get(d.id)??null;
      const display=winner?milestoneDisplayHF2(winner,d):{value:'No determinado',fullValue:'No determinado',widthFactor:1};
      return {definition:d,winner,...display,note:milestoneComparisonHF3(d,winner,display.fullValue)};
    });
  });
  readonly percent=computed(()=>{const p=this.service.progress();return p.total>0?Math.min(100,Math.floor(p.examined/p.total*100)):0;});
  readonly updateStatus=computed(()=>milestoneStatusHF4(this.service.progress(),{error:!!this.service.error(),paused:this.service.paused(),busy:this.service.busy(),galaxyCount:this.service.galaxies().length}));
  readonly coverageIncomplete=computed(()=>milestoneCoverageIncompleteHF4(this.service.progress()));
  readonly complete=computed(()=>this.updateStatus().kind==='updated');
  ngOnInit():void{this.service.refresh();}
  select(category:MilestoneCategory):void{this.category.set(category);}
  galaxyName(index:string):string{return this.service.galaxies().find(g=>g.index===index)?.title??'Galaxia confirmada';}
  params(winner:StoredMilestone):Readonly<Record<string,string>>{return {...winner.action.queryParams,u:this.service.universeRef()};}
  date(value:number):string{return new Date(value).toLocaleDateString('es-ES',{dateStyle:'medium'});}
  format(value:number):string{return value.toLocaleString('es-ES');}
}
