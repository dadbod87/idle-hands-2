import {spawn} from 'node:child_process';
import {explicitTestFixture} from '../tests/helpers/native-sql-scope.ts';

const domain=explicitTestFixture(process.env.IH2_TEST_DATABASE_URL,'ih2_test');
explicitTestFixture(process.env.IH2_HTTP_TEST_DATABASE_URL,'ih2_http_test');
if(domain.port!=='56371')process.env.IH2_PG_DOCKER??='1';
const child=spawn(process.execPath,[
 '--experimental-strip-types','--test','tests/server-store.test.ts','tests/server-http.test.ts',
],{env:process.env,stdio:'inherit'});
child.on('exit',code=>{process.exitCode=code??1;});
