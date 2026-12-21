import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LiveMeetingService {

  private meetingActiveSubject = new BehaviorSubject<boolean>(false);
  meetingActive$ = this.meetingActiveSubject.asObservable();

  private meetingMinimizedSubject = new BehaviorSubject<boolean>(false);
  meetingMinimized$ = this.meetingMinimizedSubject.asObservable();

  private meetingNameSubject = new BehaviorSubject<string>('');
  meetingName$ = this.meetingNameSubject.asObservable();

  private meetingLinkSubject = new BehaviorSubject<string>('');
  meetingLink$ = this.meetingLinkSubject.asObservable();

  startMeeting(name: string, link: string): void {
    this.meetingNameSubject.next(name);
    this.meetingLinkSubject.next(link);
    this.meetingActiveSubject.next(true);
    this.meetingMinimizedSubject.next(false);
  }

  minimizeMeeting(): void {
    this.meetingMinimizedSubject.next(true);
  }

  restoreMeeting(): void {
    this.meetingMinimizedSubject.next(false);
  }

  endMeeting(): void {
    this.meetingActiveSubject.next(false);
    this.meetingMinimizedSubject.next(false);
    this.meetingNameSubject.next('');
    this.meetingLinkSubject.next('');
  }
}