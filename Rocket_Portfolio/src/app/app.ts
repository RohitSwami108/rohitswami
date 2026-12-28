import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { CanvasBackdropComponent } from './components/canvas-backdrop/canvas-backdrop.component';
import { ContactComponent } from './components/contact/contact.component';
import { HeroComponent } from './components/hero/hero.component';
import { JourneyComponent } from './components/journey/journey.component';
import { LearningComponent } from './components/learning/learning.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { SkillsComponent } from './components/skills/skills.component';
import { WorkComponent } from './components/work/work.component';
import { MotionService } from './services/motion.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CanvasBackdropComponent,
    NavbarComponent,
    HeroComponent,
    JourneyComponent,
    WorkComponent,
    SkillsComponent,
    LearningComponent,
    ContactComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements AfterViewInit, OnDestroy {
  @ViewChild('pageRoot', { static: true }) private pageRoot!: ElementRef<HTMLElement>;
  private readonly motion = inject(MotionService);

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.motion.init(this.pageRoot.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.motion.destroy();
  }
}
