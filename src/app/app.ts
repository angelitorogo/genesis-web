import {
  ChangeDetectionStrategy,
  Component,
  inject,
  DestroyRef,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {ScientificMilestonesService} from './presentation/scientific-exploration/scientific-milestones-4113-hf1.service';
import {GenesisUniversalArchiveAutoIndex38BisB6} from './presentation/genesis-archive/38-bis/genesis-universal-archive-autoindex-38-bis-b6';

import {
  GalaxyFocusTransition,
} from './presentation/galaxy-focus-transition/galaxy-focus-transition';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    GalaxyFocusTransition,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly archiveUpdater=inject(GenesisUniversalArchiveAutoIndex38BisB6);
  private readonly milestones=inject(ScientificMilestonesService);
  private readonly destroyRef=inject(DestroyRef);
  constructor(){
    this.archiveUpdater.start();
    this.milestones.start();
    this.destroyRef.onDestroy(()=>{this.milestones.stop();this.archiveUpdater.stop();});
  }
}