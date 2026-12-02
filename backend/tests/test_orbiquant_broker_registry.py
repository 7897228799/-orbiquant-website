"""Offline invariants: no broker connection, orders or real P&L are claimed."""
import unittest
from orbiquant_broker_registry import BROKERS, BY_ID, broker_catalog, select_broker, historical_feed_ready, validated_symbol, ORDER_EXECUTION_ENABLED

class BrokerCatalogTest(unittest.TestCase):
    def test_exact_four_providers(self):
        self.assertEqual(set(BY_ID), {'zerodha','angel-one','dhan','kotak-neo'})
    def test_all_start_disconnected(self):
        self.assertTrue(all(x['status']=='NOT_CONNECTED' for x in broker_catalog()))
        self.assertFalse(any(x['data_verified'] or x['order_execution_enabled'] for x in broker_catalog()))
    def test_selection_is_not_authentication(self):
        self.assertEqual(select_broker('dhan'),'dhan')
        self.assertFalse(historical_feed_ready(broker_id='dhan',session_valid=False,data_plan_valid=True,permitted=True))
        with self.assertRaises(ValueError): select_broker('unknown')
    def test_data_gate_and_paper_only(self):
        self.assertFalse(ORDER_EXECUTION_ENABLED)
        self.assertTrue(historical_feed_ready(broker_id='kotak-neo',session_valid=True,data_plan_valid=True,permitted=True))
        with self.assertRaises(ValueError): validated_symbol('FINNIFTY')
        self.assertEqual(validated_symbol('NIFTY'),'NIFTY')

if __name__=='__main__': unittest.main()