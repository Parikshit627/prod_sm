import { LiveMeetingService } from 'src/app/service/live-meeting.service';
import {
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  ChangeDetectorRef
} from '@angular/core';

@Component({
  selector: 'app-live-meeting',
  templateUrl: './live-meeting.component.html',
  styleUrls: ['./live-meeting.component.scss']
})
export class LiveMeetingComponent implements OnDestroy {
    constructor(
  private cdr: ChangeDetectorRef,
  private liveMeetingService: LiveMeetingService
) {}

  @ViewChild('cameraVideo')
  cameraVideo?: ElementRef<HTMLVideoElement>;

  @ViewChild('screenVideo')
  screenVideo?: ElementRef<HTMLVideoElement>;

  cameraStream?: MediaStream;
  screenStream?: MediaStream;
  microphoneStream?: MediaStream;
  recordingStream?: MediaStream;

  mediaRecorder?: MediaRecorder;
  recordedChunks: Blob[] = [];

  isCameraOn = false;
  isMicOn = false;
  isScreenSharing = false;
  isRecording = false;

 async toggleCamera(): Promise<void> {
  try {
    if (this.isCameraOn) {
      this.cameraStream?.getTracks().forEach(track => track.stop());

      if (this.cameraVideo) {
        this.cameraVideo.nativeElement.srcObject = null;
      }

      this.cameraStream = undefined;
      this.isCameraOn = false;
      return;
    }

    this.cameraStream = await navigator.mediaDevices.getUserMedia({
      video: true
    });

    this.isCameraOn = true;
    this.cdr.detectChanges();

    const video = this.cameraVideo?.nativeElement;

    if (video) {
      video.srcObject = this.cameraStream;
      video.muted = true;
      await video.play();
    }

  } catch (error) {
    console.error('Camera error:', error);
    this.isCameraOn = false;
    alert('Camera access nahi mil paya. Browser permission check karein.');
  }
}

  async toggleMicrophone(): Promise<void> {
    try {
      if (this.isMicOn) {
        this.microphoneStream?.getAudioTracks().forEach(track => track.stop());
        this.microphoneStream = undefined;
        this.isMicOn = false;
        return;
      }

      this.microphoneStream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      this.isMicOn = true;

    } catch (error) {
      console.error('Microphone error:', error);
      alert('Microphone access nahi mil paya.');
    }
  }

 async toggleScreenShare(): Promise<void> {
  try {
    if (this.isScreenSharing) {
      this.stopScreenShare();
      return;
    }

    if (!navigator.mediaDevices?.getDisplayMedia) {
      alert('Screen sharing is not supported in this browser.');
      return;
    }

    const stream = await navigator.mediaDevices.getDisplayMedia({
  video: true,
  audio: false
});

    this.screenStream = stream;
    this.isScreenSharing = true;

    this.cdr.detectChanges();

    const video = this.screenVideo?.nativeElement;

    if (!video) {
      console.error('Screen video element not found.');
      this.stopScreenShare();
      return;
    }

    video.srcObject = stream;
    video.muted = true;

    await video.play();

    console.log('Screen sharing started.');
    console.log('Video dimensions:', video.videoWidth, video.videoHeight);
    console.log('Screen track:', stream.getVideoTracks()[0]?.getSettings());

    stream.getVideoTracks()[0].addEventListener('ended', () => {
      this.stopScreenShare();
    });

  } catch (error) {
    console.error('Screen sharing error:', error);
    this.isScreenSharing = false;
    this.screenStream = undefined;
    this.cdr.detectChanges();
  }
}

 stopScreenShare(): void {
  this.screenStream?.getTracks().forEach(track => track.stop());

  const video = this.screenVideo?.nativeElement;

  if (video) {
    video.pause();
    video.srcObject = null;
  }

  this.screenStream = undefined;
  this.isScreenSharing = false;

  this.cdr.detectChanges();
}
  startRecording(): void {
    const tracks: MediaStreamTrack[] = [];

    if (this.screenStream) {
      tracks.push(...this.screenStream.getVideoTracks());
      tracks.push(...this.screenStream.getAudioTracks());
    }

    if (this.microphoneStream) {
      tracks.push(...this.microphoneStream.getAudioTracks());
    }

    if (tracks.length === 0) {
      alert('Recording ke liye pehle screen share ya microphone start karein.');
      return;
    }

    this.recordingStream = new MediaStream(tracks);
    this.recordedChunks = [];

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';

    this.mediaRecorder = new MediaRecorder(
      this.recordingStream,
      { mimeType }
    );

    this.mediaRecorder.ondataavailable = (event: BlobEvent) => {
      if (event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    this.mediaRecorder.onstop = () => {
      const videoBlob = new Blob(this.recordedChunks, {
        type: 'video/webm'
      });

      const videoUrl = URL.createObjectURL(videoBlob);
      const downloadLink = document.createElement('a');

      downloadLink.href = videoUrl;
      downloadLink.download = `SurveyMaster-Recording-${Date.now()}.webm`;
      downloadLink.click();

      URL.revokeObjectURL(videoUrl);
    };

    this.mediaRecorder.start();
    this.isRecording = true;
  }

  stopRecording(): void {
    if (this.mediaRecorder?.state === 'recording') {
      this.mediaRecorder.stop();
    }

    this.isRecording = false;
  }

 endStream(): void {
  if (this.isRecording) {
    this.stopRecording();
  }

  this.stopScreenShare();

  this.cameraStream?.getTracks().forEach(track => track.stop());
  this.microphoneStream?.getTracks().forEach(track => track.stop());

  this.cameraStream = undefined;
  this.microphoneStream = undefined;

  this.isCameraOn = false;
  this.isMicOn = false;

  // End global Live Meeting
  this.liveMeetingService.endMeeting();
}

  ngOnDestroy(): void {
    this.endStream();
  }
}
