import asyncio
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from fastapi import HTTPException
from app import promo_main  # import the app before its router to avoid the existing circular import
from app import local_broker_market as m

ALL={
 'LOCAL_MOTILAL_API_KEY':'test-api-key',
 'LOCAL_MOTILAL_API_SECRET':'test-api-secret',
 'LOCAL_MOTILAL_AUTH_TOKEN':'test-auth-token',
 'LOCAL_MOTILAL_ACCESS_TOKEN':'test-access-token',
 'LOCAL_MOTILAL_CLIENT_ID':'test-client-id',
 'LOCAL_MOTILAL_PUBLIC_IP':'1.2.3.4',
 'LOCAL_MOTILAL_LOCAL_IP':'192.168.0.1',
 'LOCAL_MOTILAL_MAC':'aa:bb:cc:dd:ee:ff',
 'LOCAL_PRIVATE_QUOTES_ENABLED':'true',
 'APP_ENV':'development'
}

class Resp:
 def __init__(self,json_data):self.status_code=200;self.json_data=json_data
 def json(self):return self.json_data

class Client:
 def __init__(self,*args,**kwargs):self.called=[]
 async def __aenter__(self):return self
 async def __aexit__(self,*args):return False
 async def post(self,url,headers,json):
  self.called.append((url,headers,json))
  if 'getindexdatabyexchangename' in url:
   if json['exchangename']=='NSE':
    return Resp({'status':'SUCCESS','data':[{'indexname':'Nifty 50','indexcode':26000},{'indexname':'Nifty Bank','indexcode':26009}]})
   return Resp({'status':'SUCCESS','data':[{'indexname':'S&P BSE SENSEX','indexcode':999901}]})
  if 'getindexltpdata' in url:
   return Resp({'status':'SUCCESS','data':[{'scripcode':json['scripcode'],'ltp':{'26000':25560.5,'26009':57021.2,'999901':83221.1}[json['scripcode']]}]})
  raise AssertionError('Unexpected endpoint')

class TestMotilal(unittest.TestCase):
 def setUp(self): m._MOTILAL_INDEX_CACHE.clear()
 def test_no_credentials_fails_closed(self):
  with patch.dict(os.environ,{k:'' for k in ALL},clear=False):
   with self.assertRaises(HTTPException) as err: asyncio.run(m.fetch('Motilal Oswal'))
  self.assertEqual(err.exception.status_code,412)
 def test_index_identifiers_match_only_explicit_names(self):
  self.assertTrue(m._index_matches('BANKNIFTY','Nifty Bank'))
  self.assertTrue(m._index_matches('SENSEX','S&P BSE SENSEX'))
  self.assertFalse(m._index_matches('NIFTY','Nifty Bank'))
 def test_live_readonly_ltp_normalization(self):
  dummy=Client()
  with patch.dict(os.environ,ALL,clear=False),patch.object(m.httpx,'AsyncClient',return_value=dummy):
   out=asyncio.run(m.fetch('Motilal Oswal'))
  values={q['symbol']:q['price'] for q in out['quotes']}
  self.assertEqual(values,{'NIFTY':25560.5,'BANKNIFTY':57021.2,'SENSEX':83221.1})
  self.assertEqual(out['quotes'][0]['status'],'snapshot_time_unverified')
  self.assertEqual(out['trading_enabled'],False)
  self.assertEqual(len(dummy.called),5)
  first=dummy.called[0]
  self.assertEqual(first[1]['Authorization'],'test-auth-token')
  self.assertEqual(first[1]['accesstoken'],'test-access-token')
  self.assertEqual(first[2],{'exchangename':'NSE'})
 def test_missing_local_flag_blocks_endpoint(self):
  class Req:client=type('C',(),{'host':'127.0.0.1'})()
  with patch.dict(os.environ,{'LOCAL_PRIVATE_QUOTES_ENABLED':'false','APP_ENV':'development'}):
   with self.assertRaises(HTTPException) as err:m.only_local(Req())
  self.assertEqual(err.exception.status_code,404)
if __name__=='__main__': unittest.main()
