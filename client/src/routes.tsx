import { Route, Switch } from 'wouter';
import App from './App';
import EmbedPage from './pages/EmbedPage';

export default function Routes() {
  return (
    <Switch>
      <Route path="/" component={App} />
      <Route path="/embed" component={EmbedPage} />
    </Switch>
  );
}