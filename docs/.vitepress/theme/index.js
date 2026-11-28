import DefaultTheme from 'vitepress/theme'
import './custom.css'
import StickyAudioPlayer from '../components/StickyAudioPlayer.vue'
import WakeSimulator from '../components/WakeSimulator.vue'
import LoomSimulator from '../components/LoomSimulator.vue'
import MillSimulator from '../components/MillSimulator.vue'
import HopfionViewer from '../components/HopfionViewer.vue'
import FrictionReplay from '../components/FrictionReplay.vue'
import EmberSimulator from '../components/EmberSimulator.vue'
import CascadeSimulator from '../components/CascadeSimulator.vue'
import DiracSimulator from '../components/DiracSimulator.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('StickyAudioPlayer', StickyAudioPlayer);
    app.component('WakeSimulator', WakeSimulator);
    app.component('LoomSimulator', LoomSimulator);
    app.component('MillSimulator', MillSimulator);
    app.component('HopfionViewer', HopfionViewer);
    app.component('FrictionReplay', FrictionReplay);
    app.component('EmberSimulator', EmberSimulator);
    app.component('CascadeSimulator', CascadeSimulator);
    app.component('DiracSimulator', DiracSimulator);
  }
}
