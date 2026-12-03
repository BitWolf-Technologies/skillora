import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'browser_stub.dart' if (dart.library.js_interop) 'browser_web.dart';

class SkilloraApi {
  SkilloraApi({Dio? client})
    : dio =
          client ??
          Dio(
            BaseOptions(
              baseUrl: const String.fromEnvironment(
                'API_BASE_URL',
                defaultValue: kIsWeb ? '/api' : 'http://10.0.2.2:4200/api',
              ),
              connectTimeout: const Duration(seconds: 20),
              receiveTimeout: const Duration(seconds: 60),
              headers: {
                'X-Skillora-Client': 'mobile',
                'Content-Type': 'application/json',
              },
            ),
          ) {
    configureBrowser(dio);
    dio.interceptors.add(
      InterceptorsWrapper(
        onError: (error, handler) {
          assert(() {
            debugPrint(
              'Skillora API ${error.requestOptions.method} ${error.requestOptions.path}: ${error.response?.statusCode} ${errorMessage(error)}',
            );
            return true;
          }());
          if (error.response?.statusCode == 401 &&
              error.requestOptions.path != '/auth/login') {
            onUnauthorized?.call();
          }
          handler.next(error);
        },
      ),
    );
  }
  VoidCallback? onUnauthorized;
  final Dio dio;
  final storage = const FlutterSecureStorage(
    aOptions: AndroidOptions(encryptedSharedPreferences: true),
  );
  Future<void> restore() async {
    if (!kIsWeb) {
      final token = await storage.read(key: 'skillora-session');
      if (token != null) {
        dio.options.headers['Authorization'] = 'Bearer $token';
      }
    }
  }

  Future<void> remember(Map<String, dynamic> data) async {
    if (data['token'] != null) {
      dio.options.headers['Authorization'] = 'Bearer ${data['token']}';
      if (!kIsWeb) {
        await storage.write(key: 'skillora-session', value: data['token']);
      }
    }
  }

  Future<void> forget() async {
    dio.options.headers.remove('Authorization');
    if (!kIsWeb) {
      await storage.delete(key: 'skillora-session');
    }
  }

  Future<dynamic> get(String path, [Map<String, dynamic>? params]) async =>
      (await dio.get(path, queryParameters: params)).data;
  Future<dynamic> post(String path, [Map<String, dynamic>? body]) async =>
      (await dio.post(path, data: body ?? {})).data;
  Future<dynamic> patch(String path, Map<String, dynamic> body) async =>
      (await dio.patch(path, data: body)).data;
  Future<dynamic> delete(String path) async => (await dio.delete(path)).data;
  Uri media(String path) {
    if (path.startsWith('https://')) {
      return Uri.parse(path);
    }
    const origin = String.fromEnvironment(
      'WEB_URL',
      defaultValue: 'http://localhost:3200',
    );
    return Uri.parse('$origin$path');
  }
}

String errorMessage(Object error) {
  if (error is DioException) {
    final data = error.response?.data;
    if (data is Map && data['message'] is String) {
      return data['message'];
    }
    return 'Cannot reach your learning space. Check your connection and try again.';
  }
  return 'Something went wrong. Please try again.';
}
