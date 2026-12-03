import 'package:dio/browser.dart';
import 'package:dio/dio.dart';

void configureBrowser(Dio dio) {
  dio.httpClientAdapter = BrowserHttpClientAdapter()..withCredentials = true;
}
